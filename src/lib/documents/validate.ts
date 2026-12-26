import { isIsoDate } from "@/lib/dates";
import { formatEuro, parseEuro, percentageOf, sumCents } from "@/lib/money";
import type { ExtractedDocument, FieldKey, RegisteredDocument } from "./types";

export const CONFIDENCE_THRESHOLD = 0.8;

export const FIELD_LABELS: Record<FieldKey, string> = {
  supplier: "Supplier",
  documentNumber: "Document number",
  issueDate: "Document date",
  dueDate: "Due date",
  originalReference: "Credits invoice",
  subtotal: "Subtotal",
  vatRate: "VAT rate",
  vatAmount: "VAT amount",
  total: "Total",
};

export interface Check {
  id:
    | "required"
    | "lines"
    | "subtotal"
    | "vat"
    | "total"
    | "duplicate"
    | "confidence";
  label: string;
  passed: boolean;
  detail: string;
  /** Fields to look at when the check fails. */
  fields: FieldKey[];
}

export function requiredFields(document: ExtractedDocument): FieldKey[] {
  const always: FieldKey[] = [
    "supplier",
    "documentNumber",
    "issueDate",
    "subtotal",
    "vatRate",
    "vatAmount",
    "total",
  ];
  return document.kind === "credit-note"
    ? [...always, "originalReference"]
    : [...always, "dueDate"];
}

function normaliseKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function findDuplicate(
  document: ExtractedDocument,
  register: readonly RegisteredDocument[],
): RegisteredDocument | null {
  const { supplier, documentNumber } = document.fields;
  if (!documentNumber.value.trim()) return null;
  return (
    register.find(
      (entry) =>
        normaliseKey(entry.supplier) === normaliseKey(supplier.value) &&
        normaliseKey(entry.documentNumber) ===
          normaliseKey(documentNumber.value),
    ) ?? null
  );
}

function compareAmounts(
  id: Check["id"],
  label: string,
  expected: number | null,
  actual: number | null,
  fields: FieldKey[],
): Check {
  if (expected === null || actual === null) {
    return {
      id,
      label,
      fields,
      passed: false,
      detail: "An amount is missing or cannot be read",
    };
  }
  const passed = expected === actual;
  return {
    id,
    label,
    fields,
    passed,
    detail: passed
      ? formatEuro(actual)
      : `Calculated ${formatEuro(expected)}, document says ${formatEuro(actual)}. That is ${formatEuro(Math.abs(actual - expected))} too ${actual < expected ? "low" : "high"}. Compare it with the document.`,
  };
}

function checkRequired(document: ExtractedDocument): Check {
  const missing = requiredFields(document).filter(
    (key) => !document.fields[key].value.trim(),
  );
  const invalidDates = (["issueDate", "dueDate"] as const).filter((key) => {
    const value = document.fields[key].value.trim();
    return value !== "" && !isIsoDate(value);
  });
  const problems = [...missing, ...invalidDates];
  return {
    id: "required",
    label: "Required fields are present",
    passed: problems.length === 0,
    detail:
      problems.length === 0
        ? "All fields are filled in"
        : missing.length > 0
          ? `Missing: ${missing.map((key) => FIELD_LABELS[key].toLowerCase()).join(", ")}`
          : "Use the date format YYYY-MM-DD",
    fields: problems,
  };
}

function checkConfidence(document: ExtractedDocument): Check {
  const uncertain = requiredFields(document).filter((key) => {
    const field = document.fields[key];
    return (
      field.value.trim() !== "" &&
      field.confidence < CONFIDENCE_THRESHOLD &&
      !field.isConfirmed
    );
  });
  return {
    id: "confidence",
    label: "Uncertain fields are confirmed",
    passed: uncertain.length === 0,
    detail:
      uncertain.length === 0
        ? "Nothing left to confirm"
        : `Compare with the document: ${uncertain.map((key) => FIELD_LABELS[key].toLowerCase()).join(", ")}`,
    fields: uncertain,
  };
}

/** Runs every rule. The rules are real; only the extraction is simulated. */
export function validateDocument(
  document: ExtractedDocument,
  register: readonly RegisteredDocument[],
): Check[] {
  const { fields, lines } = document;
  const subtotal = parseEuro(fields.subtotal.value);
  const vatAmount = parseEuro(fields.vatAmount.value);
  const total = parseEuro(fields.total.value);
  const vatRate = Number(fields.vatRate.value.replace(/[%\s]/g, "") || NaN);

  const lineAmounts = lines.map((line) => parseEuro(line.amount));
  const readableAmounts = lineAmounts.filter((amount) => amount !== null);
  const areLinesReadable = readableAmounts.length === lines.length;
  const wrongLine = lines.findIndex((line, index) => {
    const unitPrice = parseEuro(line.unitPrice);
    const quantity = Number(line.quantity);
    return (
      unitPrice === null ||
      !Number.isInteger(quantity) ||
      unitPrice * quantity !== lineAmounts[index]
    );
  });

  const duplicate = findDuplicate(document, register);

  return [
    checkRequired(document),
    {
      id: "lines",
      label: "Quantity × price equals each line",
      passed: wrongLine === -1,
      detail:
        wrongLine === -1
          ? `${lines.length} ${lines.length === 1 ? "line" : "lines"} checked`
          : `Line ${wrongLine + 1} does not add up`,
      fields: [],
    },
    compareAmounts(
      "subtotal",
      "Lines add up to the subtotal",
      areLinesReadable ? sumCents(readableAmounts) : null,
      subtotal,
      ["subtotal"],
    ),
    compareAmounts(
      "vat",
      "VAT follows from the rate",
      subtotal !== null && Number.isFinite(vatRate)
        ? percentageOf(subtotal, vatRate)
        : null,
      vatAmount,
      ["vatRate", "vatAmount"],
    ),
    compareAmounts(
      "total",
      "Subtotal plus VAT equals the total",
      subtotal !== null && vatAmount !== null ? subtotal + vatAmount : null,
      total,
      ["total"],
    ),
    {
      id: "duplicate",
      label: "Not registered before",
      passed: duplicate === null,
      detail: duplicate
        ? `${duplicate.documentNumber} from ${duplicate.supplier} is already registered`
        : "No document with this supplier and number",
      fields: duplicate ? ["documentNumber"] : [],
    },
    checkConfidence(document),
  ];
}

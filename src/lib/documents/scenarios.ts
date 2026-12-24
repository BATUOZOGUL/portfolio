import type {
  DocumentKind,
  ExtractedLine,
  FieldKey,
  PrintedDocument,
  RegisteredDocument,
  Scenario,
} from "./types";
import { FIELD_KEYS } from "./types";

/** Documents that count as already booked when the demonstration starts. */
export const INITIAL_REGISTER: readonly RegisteredDocument[] = [
  { supplier: "Noordlicht Parts", documentNumber: "NP-871", total: "1422.60" },
  { supplier: "Tessel Coatings", documentNumber: "TC-3308", total: "980.00" },
  { supplier: "Halvorsen Bikes", documentNumber: "HB-4417", total: "4320.00" },
];

interface ScenarioInput {
  id: string;
  name: string;
  summary: string;
  kind?: DocumentKind;
  printed: Omit<PrintedDocument, "title">;
  /** Values the simulated extraction reads differently from the paper. */
  misread?: Partial<Record<FieldKey, string>>;
  confidence?: Partial<Record<FieldKey, number>>;
}

function defineScenario(input: ScenarioInput): Scenario {
  const { printed, misread, confidence, kind = "invoice" } = input;
  const fields = Object.fromEntries(
    FIELD_KEYS.map((key) => [
      key,
      {
        value: misread?.[key] ?? printed.values[key] ?? "",
        confidence: printed.values[key] ? (confidence?.[key] ?? 0.97) : 0,
        isConfirmed: false,
      },
    ]),
  ) as Scenario["extracted"]["fields"];

  return {
    id: input.id,
    name: input.name,
    summary: input.summary,
    printed: {
      ...printed,
      title: kind === "credit-note" ? "Credit note" : "Invoice",
    },
    extracted: { kind, fields, lines: printed.lines },
  };
}

function line(
  description: string,
  quantity: string,
  unitPrice: string,
  amount: string,
): ExtractedLine {
  return { description, quantity, unitPrice, amount };
}

const NOORDLICHT = {
  supplier: "Noordlicht Parts",
  supplierAddress: ["Voorbeeldstraat 12", "0000 AA Fictiestad"],
  terms: "Payment within 30 days",
};
const ROOKMAKER = {
  supplier: "Rookmaker Tools",
  supplierAddress: ["Denkbeeldig Plein 3", "0000 BB Fictiestad"],
  terms: "Payment within 30 days",
};
const TESSEL = {
  supplier: "Tessel Coatings",
  supplierAddress: ["Verzonnenweg 41", "0000 CC Fictiestad"],
  terms: "Payment within 14 days",
};

export const SCENARIOS: readonly Scenario[] = [
  defineScenario({
    id: "correct",
    name: "Correct invoice",
    summary: "Everything adds up. It can be approved straight away.",
    printed: {
      ...NOORDLICHT,
      values: {
        supplier: "Noordlicht Parts",
        documentNumber: "NP-938",
        issueDate: "2026-11-16",
        dueDate: "2026-12-16",
        subtotal: "602.00",
        vatRate: "21%",
        vatAmount: "126.42",
        total: "728.42",
      },
      lines: [
        line("Front brake pads", "10", "24.50", "245.00"),
        line("Oil filter", "30", "8.90", "267.00"),
        line("Spark plug", "12", "7.50", "90.00"),
      ],
    },
  }),
  defineScenario({
    id: "duplicate",
    name: "Duplicate invoice",
    summary: "The same supplier and number were booked earlier.",
    printed: {
      ...NOORDLICHT,
      values: {
        supplier: "Noordlicht Parts",
        documentNumber: "NP-871",
        issueDate: "2026-09-27",
        dueDate: "2026-10-27",
        subtotal: "1175.70",
        vatRate: "21%",
        vatAmount: "246.90",
        total: "1422.60",
      },
      lines: [
        line("Rear tyre 180/55", "6", "139.80", "838.80"),
        line("Battery 12 V", "5", "67.38", "336.90"),
      ],
    },
  }),
  defineScenario({
    id: "missing",
    name: "Missing information",
    summary: "No due date is printed, but the payment terms are.",
    printed: {
      ...ROOKMAKER,
      values: {
        supplier: "Rookmaker Tools",
        documentNumber: "RK-0561",
        issueDate: "2026-11-12",
        subtotal: "318.00",
        vatRate: "21%",
        vatAmount: "66.78",
        total: "384.78",
      },
      lines: [
        line("Torque wrench 20–200 Nm", "2", "129.00", "258.00"),
        line("Hex key set", "4", "15.00", "60.00"),
      ],
    },
  }),
  defineScenario({
    id: "total",
    name: "Incorrect total",
    summary: "The supplier swapped two digits in the printed total.",
    printed: {
      ...ROOKMAKER,
      values: {
        supplier: "Rookmaker Tools",
        documentNumber: "RK-0564",
        issueDate: "2026-11-18",
        dueDate: "2026-12-18",
        subtotal: "540.00",
        vatRate: "21%",
        vatAmount: "113.40",
        total: "635.40",
      },
      lines: [
        line("Paddock stand", "4", "95.00", "380.00"),
        line("Chain cleaning kit", "8", "20.00", "160.00"),
      ],
    },
  }),
  defineScenario({
    id: "credit",
    name: "Credit note",
    summary: "Negative amounts that must point to an earlier invoice.",
    kind: "credit-note",
    printed: {
      ...TESSEL,
      terms: "To be settled with the original invoice",
      values: {
        supplier: "Tessel Coatings",
        documentNumber: "TC-CN-44",
        issueDate: "2026-11-20",
        originalReference: "TC-3308",
        subtotal: "-120.00",
        vatRate: "21%",
        vatAmount: "-25.20",
        total: "-145.20",
      },
      lines: [line("Returned: fuel tank respray", "1", "-120.00", "-120.00")],
    },
  }),
  defineScenario({
    id: "low-confidence",
    name: "Low confidence",
    summary: "A poor scan. Two fields were probably read wrongly.",
    printed: {
      ...TESSEL,
      values: {
        supplier: "Tessel Coatings",
        documentNumber: "TC-3381",
        issueDate: "2026-11-17",
        dueDate: "2026-12-01",
        subtotal: "850.00",
        vatRate: "21%",
        vatAmount: "178.50",
        total: "1028.50",
      },
      lines: [
        line("Frame powder coating", "1", "640.00", "640.00"),
        line("Wheel powder coating", "2", "105.00", "210.00"),
      ],
    },
    misread: { documentNumber: "TC-33B1", issueDate: "2026-11-11" },
    confidence: {
      documentNumber: 0.58,
      issueDate: 0.63,
      dueDate: 0.88,
      supplier: 0.91,
      total: 0.86,
    },
  }),
];

export const FIELD_KEYS = [
  "supplier",
  "documentNumber",
  "issueDate",
  "dueDate",
  "originalReference",
  "subtotal",
  "vatRate",
  "vatAmount",
  "total",
] as const;

export type FieldKey = (typeof FIELD_KEYS)[number];

export interface ExtractedField {
  value: string;
  /** Preset between 0 and 1. No model runs in this demonstration. */
  confidence: number;
  isConfirmed: boolean;
}

export interface ExtractedLine {
  description: string;
  quantity: string;
  unitPrice: string;
  amount: string;
}

export type DocumentKind = "invoice" | "credit-note";

export interface ExtractedDocument {
  kind: DocumentKind;
  fields: Record<FieldKey, ExtractedField>;
  lines: ExtractedLine[];
}

/** What is printed on the paper, which can differ from what was extracted. */
export interface PrintedDocument {
  title: string;
  supplier: string;
  supplierAddress: string[];
  terms: string;
  values: Partial<Record<FieldKey, string>>;
  lines: ExtractedLine[];
}

export interface Scenario {
  id: string;
  name: string;
  summary: string;
  printed: PrintedDocument;
  extracted: ExtractedDocument;
}

export interface RegisteredDocument {
  supplier: string;
  documentNumber: string;
  total: string;
}

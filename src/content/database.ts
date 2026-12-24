import type {
  DiagramEdge,
  DiagramNode,
} from "@/components/diagrams/node-diagram";

interface Entity extends DiagramNode {
  description: string;
  columns: { name: string; type: string; note?: string }[];
}

/** A simplified model written for this portfolio. It is not a production schema. */
export const entities: Entity[] = [
  {
    id: "party",
    label: "party",
    caption: "Customers and suppliers",
    x: 13,
    y: 18,
    mobileX: 27,
    mobileY: 8,
    description:
      "Anyone the dealership trades with. A company can be a customer and a supplier at once, so there is one table with roles instead of two tables.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "name", type: "text" },
      { name: "roles", type: "party_role[]" },
    ],
  },
  {
    id: "motorcycle",
    label: "motorcycle",
    caption: "One row per vehicle",
    x: 13,
    y: 74,
    mobileX: 73,
    mobileY: 8,
    description:
      "A physical vehicle in stock. Status moves from available to reserved to sold, and a sale is only valid together with its invoice.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "stock_number", type: "text", note: "unique" },
      { name: "status", type: "vehicle_status" },
      { name: "asking_price_cents", type: "bigint" },
    ],
  },
  {
    id: "invoice",
    label: "invoice",
    caption: "Sales, purchase, credit",
    x: 38,
    y: 18,
    mobileX: 27,
    mobileY: 31,
    description:
      "One table for all three kinds, because payments treat them alike. The unique pair of party and number stops an invoice from being booked twice.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "party_id", type: "uuid", note: "→ party" },
      { name: "motorcycle_id", type: "uuid", note: "→ motorcycle, optional" },
      { name: "number", type: "text", note: "unique per party" },
      { name: "total_cents", type: "bigint" },
    ],
  },
  {
    id: "work_order",
    label: "work_order",
    caption: "Workshop jobs",
    x: 38,
    y: 74,
    mobileX: 73,
    mobileY: 31,
    description:
      "A service job on a motorcycle. Completing it writes the used parts as stock movements in the same transaction.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "motorcycle_id", type: "uuid", note: "→ motorcycle" },
      { name: "status", type: "work_status" },
    ],
  },
  {
    id: "payment_allocation",
    label: "payment_allocation",
    caption: "Links payment and invoice",
    x: 62,
    y: 18,
    mobileX: 27,
    mobileY: 54,
    description:
      "The table that makes partial and combined payments possible. Its rows for one transaction may never add up to more than that transaction.",
    columns: [
      { name: "transaction_id", type: "uuid", note: "→ bank_transaction" },
      { name: "invoice_id", type: "uuid", note: "→ invoice" },
      { name: "amount_cents", type: "bigint" },
    ],
  },
  {
    id: "stock_movement",
    label: "stock_movement",
    caption: "Every change in stock",
    x: 62,
    y: 74,
    mobileX: 73,
    mobileY: 54,
    description:
      "Rows are only added, never changed. The quantity on the shelf is the sum of the movements, which makes every number explainable.",
    columns: [
      { name: "part_id", type: "uuid", note: "→ part" },
      { name: "work_order_id", type: "uuid", note: "→ work_order, optional" },
      { name: "change", type: "integer", note: "positive or negative" },
    ],
  },
  {
    id: "bank_transaction",
    label: "bank_transaction",
    caption: "Imported bank lines",
    x: 87,
    y: 18,
    mobileX: 27,
    mobileY: 80,
    description:
      "Stored exactly as the bank delivered it. Matching adds allocations next to it and leaves the original line untouched.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "booked_on", type: "date" },
      { name: "amount_cents", type: "bigint", note: "signed" },
    ],
  },
  {
    id: "part",
    label: "part",
    caption: "Spare-part catalogue",
    x: 87,
    y: 74,
    mobileX: 73,
    mobileY: 80,
    description:
      "What a part is and how many should at least be on the shelf. The current quantity is missing on purpose, because it follows from the movements.",
    columns: [
      { name: "id", type: "uuid", note: "primary key" },
      { name: "sku", type: "text", note: "unique" },
      { name: "minimum", type: "integer" },
    ],
  },
];

export const entityEdges: DiagramEdge[] = [
  { from: "party", to: "invoice" },
  { from: "motorcycle", to: "invoice" },
  { from: "motorcycle", to: "work_order" },
  { from: "invoice", to: "payment_allocation" },
  { from: "bank_transaction", to: "payment_allocation" },
  { from: "work_order", to: "stock_movement" },
  { from: "part", to: "stock_movement" },
];

import type { IsoDate } from "@/lib/dates";
import type { Cents } from "@/lib/money";

export const VEHICLE_STATUSES = ["available", "reserved", "sold"] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export const VEHICLE_LOCATIONS = ["Showroom", "Workshop", "Storage"] as const;
export type VehicleLocation = (typeof VEHICLE_LOCATIONS)[number];

export interface Vehicle {
  id: string;
  stockNumber: string;
  brand: string;
  model: string;
  modelYear: number;
  mileageKm: number;
  price: Cents;
  registeredOn: IsoDate;
  receivedOn: IsoDate;
  soldOn: IsoDate | null;
  status: VehicleStatus;
  location: VehicleLocation;
}

export type InvoiceKind = "sales" | "purchase" | "credit-note";

export interface Invoice {
  id: string;
  number: string;
  kind: InvoiceKind;
  party: string;
  issuedOn: IsoDate;
  dueOn: IsoDate;
  /** Always positive. `signedTotal` gives the effect on the bank account. */
  total: Cents;
  vehicleId: string | null;
}

export type InvoiceStatus = "paid" | "partly paid" | "open" | "overdue";

export interface BankTransaction {
  id: string;
  bookedOn: IsoDate;
  description: string;
  /** Positive when money comes in, negative when it goes out. */
  amount: Cents;
  invoiceId: string | null;
}

export interface Part {
  id: string;
  sku: string;
  name: string;
  bin: string;
  minimum: number;
  unitCost: Cents;
}

/** Stock is the sum of its movements. Nothing ever overwrites a quantity. */
export interface StockMovement {
  id: string;
  partId: string;
  change: number;
  reason: "Opening count" | "Delivery" | "Service job";
  reference: string;
  bookedOn: IsoDate;
}

export type WorkOrderStatus = "planned" | "in progress" | "completed";

export interface WorkOrder {
  id: string;
  number: string;
  motorcycle: string;
  task: string;
  status: WorkOrderStatus;
  scheduledOn: IsoDate;
  parts: { partId: string; quantity: number }[];
}

export type ErpModule = "Inventory" | "Finance" | "Workshop" | "Parts";

export interface Activity {
  id: string;
  module: ErpModule;
  text: string;
  on: IsoDate;
}

export interface ErpState {
  vehicles: readonly Vehicle[];
  invoices: readonly Invoice[];
  transactions: readonly BankTransaction[];
  parts: readonly Part[];
  movements: readonly StockMovement[];
  workOrders: readonly WorkOrder[];
  activity: readonly Activity[];
}

import type { Tone } from "@/components/ui/status";
import type {
  InvoiceStatus,
  VehicleStatus,
  WorkOrderStatus,
} from "@/lib/erp/types";

export const vehicleTone: Record<VehicleStatus, Tone> = {
  available: "good",
  reserved: "warn",
  sold: "neutral",
};

export const invoiceTone: Record<InvoiceStatus, Tone> = {
  paid: "good",
  "partly paid": "info",
  open: "neutral",
  overdue: "bad",
};

export const workOrderTone: Record<WorkOrderStatus, Tone> = {
  planned: "neutral",
  "in progress": "info",
  completed: "good",
};

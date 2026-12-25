import { formatEuro, sumCents } from "@/lib/money";
import { invoiceStatus, outstandingInvoices, toOpenItems } from "./selectors";
import type { ErpState, Invoice } from "./types";

export function invoiceOfVehicle(
  state: ErpState,
  vehicleId: string,
): Invoice | undefined {
  return state.invoices.find((invoice) => invoice.vehicleId === vehicleId);
}

export interface Effect {
  label: string;
  before: string;
  after: string;
}

function receivable(state: ErpState): string {
  return formatEuro(
    sumCents(
      toOpenItems(state)
        .map(({ openAmount }) => openAmount)
        .filter((amount) => amount > 0),
    ),
  );
}

function unpaidSales(state: ErpState): number {
  return outstandingInvoices(state).filter(({ kind }) => kind === "sales")
    .length;
}

/** The same facts read from the state before and after a sale. */
export function describeSale(
  before: ErpState,
  after: ErpState,
  vehicleId: string,
): Effect[] {
  const statusIn = (state: ErpState) =>
    state.vehicles.find(({ id }) => id === vehicleId)?.status ?? "unknown";
  const invoiceIn = (state: ErpState) => {
    const invoice = invoiceOfVehicle(state, vehicleId);
    return invoice
      ? `${invoice.number}, ${invoiceStatus(state, invoice)}`
      : "none";
  };
  return [
    { label: "Motorcycle", read: statusIn },
    { label: "Sales invoice", read: invoiceIn },
    {
      label: "Unpaid sales invoices",
      read: (state: ErpState) => String(unpaidSales(state)),
    },
    { label: "Still to receive", read: receivable },
  ].map(({ label, read }) => ({
    label,
    before: read(before),
    after: read(after),
  }));
}

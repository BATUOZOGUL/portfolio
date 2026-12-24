import { DEMO_TODAY, type IsoDate, lastMonths } from "@/lib/dates";
import { sumCents, type Cents } from "@/lib/money";
import type { BankLine, OpenItem } from "@/lib/reconciliation/match";
import type {
  ErpState,
  Invoice,
  InvoiceStatus,
  Part,
  Vehicle,
  VehicleStatus,
} from "./types";

/** Effect of an invoice on the bank account once it is paid in full. */
export function signedTotal(invoice: Invoice): Cents {
  return invoice.kind === "purchase" ? -invoice.total : invoice.total;
}

export function paidAmount(state: ErpState, invoiceId: string): Cents {
  return Math.abs(
    sumCents(
      state.transactions
        .filter((transaction) => transaction.invoiceId === invoiceId)
        .map((transaction) => transaction.amount),
    ),
  );
}

/** Status is derived from payments and dates, so it can never disagree with them. */
export function invoiceStatus(
  state: ErpState,
  invoice: Invoice,
): InvoiceStatus {
  const paid = paidAmount(state, invoice.id);
  if (paid >= invoice.total) return "paid";
  if (invoice.dueOn < DEMO_TODAY) return "overdue";
  return paid > 0 ? "partly paid" : "open";
}

export function outstandingInvoices(state: ErpState): Invoice[] {
  return state.invoices.filter(
    (invoice) => invoiceStatus(state, invoice) !== "paid",
  );
}

export function stockLevel(state: ErpState, partId: string): number {
  return state.movements
    .filter((movement) => movement.partId === partId)
    .reduce((total, movement) => total + movement.change, 0);
}

export function partsBelowMinimum(state: ErpState): Part[] {
  return state.parts.filter(
    (part) => stockLevel(state, part.id) < part.minimum,
  );
}

export function countByStatus(
  vehicles: readonly Vehicle[],
): Record<VehicleStatus, number> {
  const counts = { available: 0, reserved: 0, sold: 0 };
  for (const vehicle of vehicles) counts[vehicle.status] += 1;
  return counts;
}

export interface InventoryBar {
  label: string;
  available: number;
  reserved: number;
  sold: number;
}

/** Counts per brand, or per model once a single brand is selected. */
export function inventoryBreakdown(
  vehicles: readonly Vehicle[],
  brand: string | null,
): InventoryBar[] {
  const inScope = vehicles.filter(
    (vehicle) => !brand || vehicle.brand === brand,
  );
  const labelOf = (vehicle: Vehicle) => (brand ? vehicle.model : vehicle.brand);
  return [...new Set(inScope.map(labelOf))].sort().map((label) => ({
    label,
    ...countByStatus(inScope.filter((vehicle) => labelOf(vehicle) === label)),
  }));
}

function isInMonth(date: IsoDate | null, month: string): boolean {
  return date !== null && date.startsWith(month);
}

export function monthlyVehicleFlow(
  vehicles: readonly Vehicle[],
  brand: string | null,
  monthCount: number,
) {
  const inScope = vehicles.filter(
    (vehicle) => !brand || vehicle.brand === brand,
  );
  return lastMonths(DEMO_TODAY, monthCount).map((month) => ({
    month,
    received: inScope.filter((v) => isInMonth(v.receivedOn, month)).length,
    sold: inScope.filter((v) => isInMonth(v.soldOn, month)).length,
  }));
}

export function monthlyCashFlow(state: ErpState, monthCount: number) {
  return lastMonths(DEMO_TODAY, monthCount).map((month) => {
    const amounts = state.transactions
      .filter((transaction) => isInMonth(transaction.bookedOn, month))
      .map((transaction) => transaction.amount);
    return {
      month,
      incoming: sumCents(amounts.filter((amount) => amount > 0)),
      outgoing: Math.abs(sumCents(amounts.filter((amount) => amount < 0))),
    };
  });
}

export interface VehicleQuery {
  search: string;
  brand: string | null;
  model: string | null;
  status: VehicleStatus | null;
  sortBy: "price" | "registeredOn" | "stockNumber";
  direction: "ascending" | "descending";
}

export function queryVehicles(
  vehicles: readonly Vehicle[],
  query: VehicleQuery,
): Vehicle[] {
  const search = query.search.trim().toLowerCase();
  const matches = vehicles.filter(
    (vehicle) =>
      (!query.brand || vehicle.brand === query.brand) &&
      (!query.model || vehicle.model === query.model) &&
      (!query.status || vehicle.status === query.status) &&
      `${vehicle.stockNumber} ${vehicle.brand} ${vehicle.model} ${vehicle.modelYear}`
        .toLowerCase()
        .includes(search),
  );
  const order = query.direction === "ascending" ? 1 : -1;
  return matches.sort((a, b) => {
    const first = a[query.sortBy];
    const second = b[query.sortBy];
    if (first === second) return a.stockNumber.localeCompare(b.stockNumber);
    return (first < second ? -1 : 1) * order;
  });
}

/** The matching engine is shared with the reconciliation project. */
export function toOpenItems(state: ErpState): OpenItem[] {
  return outstandingInvoices(state).map((invoice) => {
    const direction = Math.sign(signedTotal(invoice));
    return {
      id: invoice.id,
      reference: invoice.number,
      party: invoice.party,
      issuedOn: invoice.issuedOn,
      openAmount: direction * (invoice.total - paidAmount(state, invoice.id)),
    };
  });
}

export function unmatchedLines(state: ErpState): BankLine[] {
  return state.transactions
    .filter((transaction) => transaction.invoiceId === null)
    .map(({ id, bookedOn, amount, description }) => ({
      id,
      bookedOn,
      amount,
      description,
    }));
}

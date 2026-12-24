import { addDays, DEMO_TODAY } from "@/lib/dates";
import { formatEuro, type Cents } from "@/lib/money";
import { invoiceStatus, signedTotal, stockLevel } from "./selectors";
import type {
  ErpModule,
  ErpState,
  Vehicle,
  VehicleLocation,
  VehicleStatus,
} from "./types";

export interface VehicleChanges {
  price: Cents;
  mileageKm: number;
  location: VehicleLocation;
  status: VehicleStatus;
}

export type ErpCommand =
  | { type: "update-vehicle"; vehicleId: string; changes: VehicleChanges }
  | { type: "match-transaction"; transactionId: string; invoiceId: string }
  | { type: "unmatch-transaction"; transactionId: string }
  | { type: "receive-parts"; partId: string; quantity: number }
  | { type: "start-work-order"; workOrderId: string }
  | { type: "complete-work-order"; workOrderId: string };

export type CommandResult =
  { ok: true; state: ErpState; message: string } | { ok: false; error: string };

const MAX_PRICE: Cents = 10_000_000;

function fail(error: string): CommandResult {
  return { ok: false, error };
}

function succeed(
  state: ErpState,
  module: ErpModule,
  message: string,
): CommandResult {
  return {
    ok: true,
    message,
    state: {
      ...state,
      activity: [
        {
          id: `a${state.activity.length + 1}`,
          module,
          text: message,
          on: DEMO_TODAY,
        },
        ...state.activity,
      ],
    },
  };
}

function updateVehicle(
  state: ErpState,
  vehicle: Vehicle,
  changes: VehicleChanges,
): CommandResult {
  if (vehicle.status === "sold") {
    return fail("A sold motorcycle is locked, because its invoice exists.");
  }
  if (changes.price <= 0 || changes.price > MAX_PRICE) {
    return fail(`Enter a price between €0.01 and ${formatEuro(MAX_PRICE)}.`);
  }
  if (
    !Number.isInteger(changes.mileageKm) ||
    changes.mileageKm < vehicle.mileageKm
  ) {
    return fail(`Mileage cannot go below ${vehicle.mileageKm} km.`);
  }

  const isSale = changes.status === "sold";
  const vehicles = state.vehicles.map((candidate) =>
    candidate.id === vehicle.id
      ? { ...candidate, ...changes, soldOn: isSale ? DEMO_TODAY : null }
      : candidate,
  );
  if (!isSale) {
    return succeed(
      { ...state, vehicles },
      "Inventory",
      `${vehicle.stockNumber} saved as ${changes.status}`,
    );
  }

  // A sale touches two modules. Both changes happen together or not at all.
  const number = `INV-${3001 + state.invoices.filter(({ id }) => id.startsWith("new-")).length}`;
  return succeed(
    {
      ...state,
      vehicles,
      invoices: [
        {
          id: `new-${vehicle.id}`,
          number,
          kind: "sales",
          party: "Walk-in customer",
          issuedOn: DEMO_TODAY,
          dueOn: addDays(DEMO_TODAY, 14),
          total: changes.price,
          vehicleId: vehicle.id,
        },
        ...state.invoices,
      ],
    },
    "Inventory",
    `${vehicle.stockNumber} sold, invoice ${number} created`,
  );
}

function completeWorkOrder(
  state: ErpState,
  workOrderId: string,
): CommandResult {
  const order = state.workOrders.find(({ id }) => id === workOrderId);
  if (!order) return fail("This work order no longer exists.");
  if (order.status !== "in progress") {
    return fail(`${order.number} has to be in progress first.`);
  }

  for (const { partId, quantity } of order.parts) {
    const available = stockLevel(state, partId);
    if (available >= quantity) continue;
    const name = state.parts.find(({ id }) => id === partId)?.name ?? "Part";
    return fail(
      `${name}: ${quantity} needed, ${available} in stock. Receive a delivery first.`,
    );
  }

  return succeed(
    {
      ...state,
      workOrders: state.workOrders.map((candidate) =>
        candidate.id === workOrderId
          ? { ...candidate, status: "completed" }
          : candidate,
      ),
      movements: [
        ...state.movements,
        ...order.parts.map(({ partId, quantity }) => ({
          id: `m-${order.id}-${partId}`,
          partId,
          change: -quantity,
          reason: "Service job" as const,
          reference: order.number,
          bookedOn: DEMO_TODAY,
        })),
      ],
    },
    "Workshop",
    `${order.number} completed, parts taken from stock`,
  );
}

function matchTransaction(
  state: ErpState,
  transactionId: string,
  invoiceId: string,
): CommandResult {
  const transaction = state.transactions.find(({ id }) => id === transactionId);
  const invoice = state.invoices.find(({ id }) => id === invoiceId);
  if (!transaction || !invoice) return fail("This record no longer exists.");
  if (transaction.invoiceId) return fail("This payment is already matched.");
  if (invoiceStatus(state, invoice) === "paid") {
    return fail(`${invoice.number} is already paid.`);
  }
  if (Math.sign(transaction.amount) !== Math.sign(signedTotal(invoice))) {
    return fail(`${invoice.number} goes in the other direction.`);
  }
  return succeed(
    {
      ...state,
      transactions: state.transactions.map((candidate) =>
        candidate.id === transactionId
          ? { ...candidate, invoiceId }
          : candidate,
      ),
    },
    "Finance",
    `${formatEuro(Math.abs(transaction.amount))} matched to ${invoice.number}`,
  );
}

/**
 * Every change to the demonstration goes through this pure function. It returns
 * a new state or a reason for refusing, and never a half-applied change.
 */
export function runCommand(
  state: ErpState,
  command: ErpCommand,
): CommandResult {
  switch (command.type) {
    case "update-vehicle": {
      const vehicle = state.vehicles.find(({ id }) => id === command.vehicleId);
      return vehicle
        ? updateVehicle(state, vehicle, command.changes)
        : fail("This motorcycle no longer exists.");
    }
    case "match-transaction":
      return matchTransaction(state, command.transactionId, command.invoiceId);
    case "unmatch-transaction":
      return succeed(
        {
          ...state,
          transactions: state.transactions.map((transaction) =>
            transaction.id === command.transactionId
              ? { ...transaction, invoiceId: null }
              : transaction,
          ),
        },
        "Finance",
        "Payment returned to the review queue",
      );
    case "receive-parts": {
      const part = state.parts.find(({ id }) => id === command.partId);
      if (!part) return fail("This part no longer exists.");
      if (
        !Number.isInteger(command.quantity) ||
        command.quantity < 1 ||
        command.quantity > 500
      ) {
        return fail("Enter a whole number between 1 and 500.");
      }
      const deliveryCount = state.movements.filter(
        ({ reason }) => reason === "Delivery",
      ).length;
      const reference = `DEL-${501 + deliveryCount}`;
      return succeed(
        {
          ...state,
          movements: [
            ...state.movements,
            {
              id: `m-${reference}`,
              partId: part.id,
              change: command.quantity,
              reason: "Delivery",
              reference,
              bookedOn: DEMO_TODAY,
            },
          ],
        },
        "Parts",
        `${command.quantity} × ${part.name} received`,
      );
    }
    case "start-work-order": {
      const order = state.workOrders.find(
        ({ id }) => id === command.workOrderId,
      );
      if (order?.status !== "planned")
        return fail("Only a planned job can start.");
      return succeed(
        {
          ...state,
          workOrders: state.workOrders.map((candidate) =>
            candidate.id === order.id
              ? { ...candidate, status: "in progress" }
              : candidate,
          ),
        },
        "Workshop",
        `${order.number} started`,
      );
    }
    case "complete-work-order":
      return completeWorkOrder(state, command.workOrderId);
  }
}

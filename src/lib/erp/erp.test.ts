import { describe, expect, it } from "vitest";
import { DEMO_TODAY, isIsoDate } from "@/lib/dates";
import { type ErpCommand, runCommand } from "./commands";
import { createErpState } from "./data";
import { describeSale } from "./effects";
import {
  countByStatus,
  inventoryBreakdown,
  invoiceStatus,
  monthlyCashFlow,
  outstandingInvoices,
  queryVehicles,
  stockLevel,
  type VehicleQuery,
} from "./selectors";
import type { ErpState, Vehicle } from "./types";

const state = createErpState();

function run(from: ErpState, command: ErpCommand): ErpState {
  const result = runCommand(from, command);
  if (!result.ok) throw new Error(result.error);
  return result.state;
}

function editsOf(vehicle: Vehicle) {
  const { price, mileageKm, location, status } = vehicle;
  return { price, mileageKm, location, status };
}

const availableVehicle = state.vehicles.find((v) => v.status === "available")!;

describe("synthetic data", () => {
  it("is identical on every call", () => {
    expect(createErpState()).toEqual(state);
  });

  it("has unique ids and valid references", () => {
    const collections = [
      state.vehicles,
      state.invoices,
      state.transactions,
      state.parts,
      state.movements,
      state.workOrders,
      state.activity,
    ];
    for (const records of collections) {
      const ids = records.map((record) => record.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const invoiceIds = new Set(state.invoices.map(({ id }) => id));
    const partIds = new Set(state.parts.map(({ id }) => id));
    for (const { invoiceId } of state.transactions) {
      if (invoiceId) expect(invoiceIds).toContain(invoiceId);
    }
    for (const { partId } of state.movements) expect(partIds).toContain(partId);
  });

  it("uses whole cents and dates that are not in the future", () => {
    for (const vehicle of state.vehicles) {
      expect(Number.isInteger(vehicle.price)).toBe(true);
      expect(isIsoDate(vehicle.registeredOn)).toBe(true);
      expect(vehicle.registeredOn <= vehicle.receivedOn).toBe(true);
      expect((vehicle.soldOn ?? "") <= DEMO_TODAY).toBe(true);
      expect(vehicle.status === "sold").toBe(vehicle.soldOn !== null);
    }
    for (const { bookedOn } of state.transactions) {
      expect(bookedOn <= DEMO_TODAY).toBe(true);
    }
  });

  it("offers something to do in every module", () => {
    const counts = countByStatus(state.vehicles);
    expect(Math.min(...Object.values(counts))).toBeGreaterThan(3);
    const unmatched = state.transactions.filter((t) => !t.invoiceId);
    expect(unmatched.length).toBeGreaterThanOrEqual(4);
    const statuses = state.invoices.map((i) => invoiceStatus(state, i));
    expect(statuses).toEqual(
      expect.arrayContaining(["paid", "open", "overdue"]),
    );
  });
});

describe("queryVehicles", () => {
  const everything: VehicleQuery = {
    search: "",
    brand: null,
    model: null,
    status: null,
    sortBy: "stockNumber",
    direction: "ascending",
  };

  it("combines filters and search", () => {
    const result = queryVehicles(state.vehicles, {
      ...everything,
      brand: "Norvane",
      status: "sold",
      search: "fjord",
    });
    expect(result.length).toBeGreaterThan(0);
    for (const vehicle of result) {
      expect(vehicle).toMatchObject({ model: "Fjord 700", status: "sold" });
    }
  });

  it("sorts in both directions without changing its input", () => {
    const before = [...state.vehicles];
    const prices = queryVehicles(state.vehicles, {
      ...everything,
      sortBy: "price",
      direction: "descending",
    }).map(({ price }) => price);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
    expect(state.vehicles).toEqual(before);
  });

  it("returns nothing for an unknown term", () => {
    expect(
      queryVehicles(state.vehicles, { ...everything, search: "zzz" }),
    ).toEqual([]);
  });
});

describe("chart data", () => {
  it("accounts for every vehicle", () => {
    const total = inventoryBreakdown(state.vehicles, null).reduce(
      (sum, bar) => sum + bar.available + bar.reserved + bar.sold,
      0,
    );
    expect(total).toBe(state.vehicles.length);
  });

  it("follows the selected period", () => {
    expect(monthlyCashFlow(state, 3).map(({ month }) => month)).toEqual([
      "2026-09",
      "2026-10",
      "2026-11",
    ]);
  });
});

describe("runCommand", () => {
  it("creates an open invoice when a motorcycle is sold", () => {
    const next = run(state, {
      type: "update-vehicle",
      vehicleId: availableVehicle.id,
      changes: { ...editsOf(availableVehicle), status: "sold" },
    });
    expect(outstandingInvoices(next)).toHaveLength(
      outstandingInvoices(state).length + 1,
    );
    expect(next.invoices[0]).toMatchObject({
      vehicleId: availableVehicle.id,
      total: availableVehicle.price,
    });
    expect(state.invoices[0].vehicleId).not.toBe(availableVehicle.id);
  });

  it("sells a motorcycle once and leaves the new invoice unpaid", () => {
    const sale: ErpCommand = {
      type: "update-vehicle",
      vehicleId: availableVehicle.id,
      changes: { ...editsOf(availableVehicle), status: "sold" },
    };
    const next = run(state, sale);
    expect(invoiceStatus(next, next.invoices[0])).toBe("open");
    // A refusal carries no new state, so there cannot be a second invoice.
    const again = runCommand(next, sale);
    expect(again.ok).toBe(false);
    expect(again).not.toHaveProperty("state");
  });

  it("describes what a sale changed", () => {
    const next = run(state, {
      type: "update-vehicle",
      vehicleId: availableVehicle.id,
      changes: { ...editsOf(availableVehicle), status: "sold" },
    });
    const effects = describeSale(state, next, availableVehicle.id);
    expect(effects.slice(0, 2)).toEqual([
      { label: "Motorcycle", before: "available", after: "sold" },
      { label: "Sales invoice", before: "none", after: "INV-3001, open" },
    ]);
    expect(Number(effects[2].after)).toBe(Number(effects[2].before) + 1);
  });

  it("refuses to change a sold motorcycle or roll back mileage", () => {
    const sold = state.vehicles.find((v) => v.status === "sold")!;
    expect(
      runCommand(state, {
        type: "update-vehicle",
        vehicleId: sold.id,
        changes: { ...editsOf(sold), status: "available" },
      }).ok,
    ).toBe(false);
    expect(
      runCommand(state, {
        type: "update-vehicle",
        vehicleId: availableVehicle.id,
        changes: {
          ...editsOf(availableVehicle),
          mileageKm: availableVehicle.mileageKm - 1,
        },
      }).ok,
    ).toBe(false);
  });

  it("takes parts from stock when a job is completed", () => {
    const next = run(state, { type: "complete-work-order", workOrderId: "w3" });
    expect(stockLevel(next, "p4")).toBe(stockLevel(state, "p4") - 4);
    expect(next.workOrders.find(({ id }) => id === "w3")?.status).toBe(
      "completed",
    );
  });

  it("blocks a job without enough stock until a delivery arrives", () => {
    const blocked = runCommand(state, {
      type: "complete-work-order",
      workOrderId: "w4",
    });
    expect(blocked).toMatchObject({ ok: false });
    const restocked = run(state, {
      type: "receive-parts",
      partId: "p8",
      quantity: 4,
    });
    const next = run(restocked, {
      type: "complete-work-order",
      workOrderId: "w4",
    });
    expect(stockLevel(next, "p8")).toBe(3);
  });

  it("marks an invoice as paid once its payment is matched", () => {
    const transaction = state.transactions.find((t) => t.id === "tp-HB-4417")!;
    const next = run(state, {
      type: "match-transaction",
      transactionId: transaction.id,
      invoiceId: "ip-HB-4417",
    });
    const invoice = next.invoices.find(({ id }) => id === "ip-HB-4417")!;
    expect(invoiceStatus(state, invoice)).toBe("overdue");
    expect(invoiceStatus(next, invoice)).toBe("paid");
    expect(
      runCommand(state, {
        type: "match-transaction",
        transactionId: transaction.id,
        invoiceId: "ip-TC-CN-41",
      }).ok,
    ).toBe(false);
  });
});

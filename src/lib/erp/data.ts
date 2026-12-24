import { addDays, DEMO_TODAY, type IsoDate } from "@/lib/dates";
import type { Cents } from "@/lib/money";
import { createRandom } from "@/lib/random";
import type {
  Activity,
  BankTransaction,
  ErpState,
  Invoice,
  Part,
  StockMovement,
  Vehicle,
  VehicleStatus,
  WorkOrder,
} from "./types";

/**
 * Synthetic data for the demonstration. Brands, people, suppliers, numbers and
 * amounts are invented and unrelated to any real dealership.
 */
const CATALOGUE: Record<string, { model: string; price: Cents }[]> = {
  Brixholm: [
    { model: "Harrier 500", price: 689_000 },
    { model: "Moor 750", price: 949_500 },
  ],
  Norvane: [
    { model: "Fjord 700", price: 879_000 },
    { model: "Tundra 900", price: 1_329_000 },
  ],
  Ostrel: [
    { model: "Volt E3", price: 745_000 },
    { model: "Volt E7", price: 1_489_000 },
  ],
  Talvera: [
    { model: "Strada 125", price: 429_500 },
    { model: "Corsa 650", price: 824_000 },
  ],
};

const CUSTOMERS = [
  "Veldkamp Touring",
  "Oosterling Couriers",
  "Dekkerhof Racing",
  "Lindqvist Rentals",
  "Aldersea Motors",
  "Brouwhuis Transport",
  "Marrow & Finch",
  "Hazelhorst Riding School",
];

const VEHICLE_COUNT = 44;

function isBefore(first: IsoDate, second: IsoDate): boolean {
  return first < second;
}

function createVehicles(): Vehicle[] {
  const random = createRandom(2026);
  const brands = Object.keys(CATALOGUE);

  return Array.from({ length: VEHICLE_COUNT }, (_, index) => {
    const brand = brands[index % brands.length];
    const { model, price } = random.pick(CATALOGUE[brand]);
    const modelYear = random.integer(2021, 2026);
    const isNew = modelYear === 2026;
    const receivedOn = addDays(DEMO_TODAY, -random.integer(4, 355));
    const soldOn = addDays(receivedOn, random.integer(12, 90));

    let status: VehicleStatus = random.next() < 0.36 ? "reserved" : "available";
    if (random.next() < 0.5 && isBefore(soldOn, DEMO_TODAY)) status = "sold";

    const ageDiscount = (2026 - modelYear) * 0.07;
    // Prices are rounded to whole fifties, as on a price tag.
    const askingPrice = Math.round((price * (1 - ageDiscount)) / 5_000) * 5_000;

    return {
      id: `v${index + 1}`,
      stockNumber: `STK-${String(1040 + index)}`,
      brand,
      model,
      modelYear,
      mileageKm: isNew
        ? random.integer(2, 40)
        : (2026 - modelYear) * random.integer(1_800, 5_200),
      price: askingPrice,
      registeredOn: isNew
        ? addDays(receivedOn, -random.integer(1, 10))
        : `${modelYear}-${String(random.integer(1, 12)).padStart(2, "0")}-${String(random.integer(1, 28)).padStart(2, "0")}`,
      receivedOn,
      soldOn: status === "sold" ? soldOn : null,
      status,
      location: random.pick(["Showroom", "Showroom", "Storage", "Workshop"]),
    };
  });
}

function createSalesRecords(vehicles: Vehicle[]) {
  const random = createRandom(77);
  const invoices: Invoice[] = [];
  const transactions: BankTransaction[] = [];

  const soldVehicles = vehicles
    .filter((vehicle) => vehicle.soldOn !== null)
    .sort((a, b) => (a.soldOn ?? "").localeCompare(b.soldOn ?? ""));

  soldVehicles.forEach((vehicle, index) => {
    const issuedOn = vehicle.soldOn ?? DEMO_TODAY;
    const number = `INV-${2050 + index}`;
    const party = CUSTOMERS[index % CUSTOMERS.length];
    const paidOn = addDays(issuedOn, random.integer(1, 14));
    const invoiceId = `is${index + 1}`;

    invoices.push({
      id: invoiceId,
      number,
      kind: "sales",
      party,
      issuedOn,
      dueOn: addDays(issuedOn, 14),
      total: vehicle.price,
      vehicleId: vehicle.id,
    });

    // The most recent sales are still waiting for a payment to be matched.
    const isRecent = index >= soldVehicles.length - 4;
    const hasNotPaid = index === soldVehicles.length - 1;
    if (hasNotPaid || !isBefore(paidOn, DEMO_TODAY)) return;
    transactions.push({
      id: `ts${index + 1}`,
      bookedOn: paidOn,
      description: `${party} ${number}`,
      amount: vehicle.price,
      invoiceId: isRecent ? null : invoiceId,
    });
  });

  return { invoices, transactions };
}

interface PurchaseSeed {
  number: string;
  party: string;
  daysAgo: number;
  total: Cents;
  payment: "matched" | "unmatched" | "none";
}

const PURCHASES: PurchaseSeed[] = [
  {
    number: "HB-4102",
    party: "Halvorsen Bikes",
    daysAgo: 338,
    total: 1_184_000,
    payment: "matched",
  },
  {
    number: "NP-612",
    party: "Noordlicht Parts",
    daysAgo: 301,
    total: 96_420,
    payment: "matched",
  },
  {
    number: "HB-4166",
    party: "Halvorsen Bikes",
    daysAgo: 270,
    total: 1_526_500,
    payment: "matched",
  },
  {
    number: "TC-2981",
    party: "Tessel Coatings",
    daysAgo: 242,
    total: 61_800,
    payment: "matched",
  },
  {
    number: "HB-4230",
    party: "Halvorsen Bikes",
    daysAgo: 211,
    total: 1_342_000,
    payment: "matched",
  },
  {
    number: "NP-740",
    party: "Noordlicht Parts",
    daysAgo: 180,
    total: 128_375,
    payment: "matched",
  },
  {
    number: "HB-4291",
    party: "Halvorsen Bikes",
    daysAgo: 151,
    total: 1_798_000,
    payment: "matched",
  },
  {
    number: "RK-0490",
    party: "Rookmaker Tools",
    daysAgo: 122,
    total: 84_900,
    payment: "matched",
  },
  {
    number: "HB-4355",
    party: "Halvorsen Bikes",
    daysAgo: 92,
    total: 1_265_500,
    payment: "matched",
  },
  {
    number: "NP-871",
    party: "Noordlicht Parts",
    daysAgo: 64,
    total: 142_260,
    payment: "matched",
  },
  {
    number: "HB-4417",
    party: "Halvorsen Bikes",
    daysAgo: 41,
    total: 1_432_000,
    payment: "unmatched",
  },
  {
    number: "TC-3308",
    party: "Tessel Coatings",
    daysAgo: 36,
    total: 98_000,
    payment: "none",
  },
  {
    number: "NP-922",
    party: "Noordlicht Parts",
    daysAgo: 25,
    total: 72_900,
    payment: "unmatched",
  },
  {
    number: "RK-0552",
    party: "Rookmaker Tools",
    daysAgo: 12,
    total: 74_606,
    payment: "none",
  },
];

const CREDIT_NOTES: PurchaseSeed[] = [
  {
    number: "NP-CN-18",
    party: "Noordlicht Parts",
    daysAgo: 172,
    total: 12_840,
    payment: "matched",
  },
  {
    number: "TC-CN-41",
    party: "Tessel Coatings",
    daysAgo: 20,
    total: 14_520,
    payment: "none",
  },
];

function createSupplierRecords() {
  const invoices: Invoice[] = [];
  const transactions: BankTransaction[] = [];

  const addRecords = (seeds: PurchaseSeed[], kind: Invoice["kind"]) => {
    for (const seed of seeds) {
      const invoiceId = `ip-${seed.number}`;
      const issuedOn = addDays(DEMO_TODAY, -seed.daysAgo);
      invoices.push({
        id: invoiceId,
        number: seed.number,
        kind,
        party: seed.party,
        issuedOn,
        dueOn: addDays(issuedOn, 30),
        total: seed.total,
        vehicleId: null,
      });
      if (seed.payment === "none") continue;
      transactions.push({
        id: `tp-${seed.number}`,
        bookedOn: addDays(issuedOn, 18),
        description: `${seed.party} ${seed.number}`,
        amount: kind === "credit-note" ? seed.total : -seed.total,
        invoiceId: seed.payment === "matched" ? invoiceId : null,
      });
    }
  };

  addRecords(PURCHASES, "purchase");
  addRecords(CREDIT_NOTES, "credit-note");
  transactions.push({
    id: "tp-charges",
    bookedOn: addDays(DEMO_TODAY, -10),
    description: "Account charges November",
    amount: -1_890,
    invoiceId: null,
  });
  return { invoices, transactions };
}

const PARTS: (Part & { opening: number })[] = [
  {
    id: "p1",
    sku: "BRK-114",
    name: "Front brake pads",
    bin: "A1",
    minimum: 6,
    unitCost: 2_450,
    opening: 14,
  },
  {
    id: "p2",
    sku: "BRK-118",
    name: "Rear brake pads",
    bin: "A1",
    minimum: 6,
    unitCost: 2_180,
    opening: 5,
  },
  {
    id: "p3",
    sku: "OIL-040",
    name: "Oil filter",
    bin: "A3",
    minimum: 10,
    unitCost: 890,
    opening: 26,
  },
  {
    id: "p4",
    sku: "OIL-210",
    name: "Engine oil 10W-40, 1 L",
    bin: "A4",
    minimum: 20,
    unitCost: 1_120,
    opening: 48,
  },
  {
    id: "p5",
    sku: "CHN-520",
    name: "Chain and sprocket set",
    bin: "B2",
    minimum: 3,
    unitCost: 11_900,
    opening: 4,
  },
  {
    id: "p6",
    sku: "BAT-012",
    name: "Battery 12 V",
    bin: "B4",
    minimum: 4,
    unitCost: 6_840,
    opening: 7,
  },
  {
    id: "p7",
    sku: "TYR-120",
    name: "Front tyre 120/70",
    bin: "C1",
    minimum: 4,
    unitCost: 10_650,
    opening: 5,
  },
  {
    id: "p8",
    sku: "TYR-180",
    name: "Rear tyre 180/55",
    bin: "C1",
    minimum: 4,
    unitCost: 13_980,
    opening: 1,
  },
  {
    id: "p9",
    sku: "SPK-009",
    name: "Spark plug",
    bin: "A2",
    minimum: 12,
    unitCost: 740,
    opening: 34,
  },
  {
    id: "p10",
    sku: "AIR-077",
    name: "Air filter",
    bin: "A3",
    minimum: 5,
    unitCost: 1_960,
    opening: 9,
  },
  {
    id: "p11",
    sku: "LVR-031",
    name: "Clutch lever",
    bin: "B1",
    minimum: 2,
    unitCost: 3_310,
    opening: 3,
  },
  {
    id: "p12",
    sku: "FLD-055",
    name: "Brake fluid DOT 4",
    bin: "A4",
    minimum: 6,
    unitCost: 960,
    opening: 11,
  },
];

const WORK_ORDERS: WorkOrder[] = [
  {
    id: "w1",
    number: "WO-318",
    motorcycle: "Norvane Fjord 700",
    task: "Annual service",
    status: "completed",
    scheduledOn: "2026-11-17",
    parts: [
      { partId: "p3", quantity: 1 },
      { partId: "p4", quantity: 4 },
    ],
  },
  {
    id: "w2",
    number: "WO-321",
    motorcycle: "Talvera Corsa 650",
    task: "Replace front brake pads",
    status: "completed",
    scheduledOn: "2026-11-23",
    parts: [
      { partId: "p1", quantity: 2 },
      { partId: "p12", quantity: 1 },
    ],
  },
  {
    id: "w3",
    number: "WO-324",
    motorcycle: "Brixholm Moor 750",
    task: "Major service",
    status: "in progress",
    scheduledOn: "2026-11-30",
    parts: [
      { partId: "p3", quantity: 1 },
      { partId: "p4", quantity: 4 },
      { partId: "p9", quantity: 2 },
    ],
  },
  {
    id: "w4",
    number: "WO-325",
    motorcycle: "Norvane Tundra 900",
    task: "New tyres, front and rear",
    status: "in progress",
    scheduledOn: "2026-11-30",
    parts: [
      { partId: "p7", quantity: 1 },
      { partId: "p8", quantity: 2 },
    ],
  },
  {
    id: "w5",
    number: "WO-327",
    motorcycle: "Talvera Strada 125",
    task: "Chain and sprocket replacement",
    status: "planned",
    scheduledOn: "2026-12-02",
    parts: [{ partId: "p5", quantity: 1 }],
  },
  {
    id: "w6",
    number: "WO-328",
    motorcycle: "Brixholm Harrier 500",
    task: "Battery replacement",
    status: "planned",
    scheduledOn: "2026-12-03",
    parts: [{ partId: "p6", quantity: 1 }],
  },
];

function createMovements(): StockMovement[] {
  const openings = PARTS.map(({ id, opening }): StockMovement => ({
    id: `m-${id}`,
    partId: id,
    change: opening,
    reason: "Opening count",
    reference: "COUNT-11",
    bookedOn: "2026-11-01",
  }));
  const used = WORK_ORDERS.filter(
    ({ status }) => status === "completed",
  ).flatMap((order) =>
    order.parts.map(({ partId, quantity }): StockMovement => ({
      id: `m-${order.id}-${partId}`,
      partId,
      change: -quantity,
      reason: "Service job",
      reference: order.number,
      bookedOn: order.scheduledOn,
    })),
  );
  return [...openings, ...used];
}

const ACTIVITY: Activity[] = [
  {
    id: "a4",
    module: "Workshop",
    text: "WO-324 started on a Brixholm Moor 750",
    on: "2026-11-30",
  },
  {
    id: "a3",
    module: "Parts",
    text: "WO-321 used 2 front brake pads and 1 brake fluid",
    on: "2026-11-23",
  },
  {
    id: "a2",
    module: "Finance",
    text: "Purchase invoice RK-0552 registered",
    on: "2026-11-18",
  },
  {
    id: "a1",
    module: "Parts",
    text: "WO-318 used 1 oil filter and 4 litres of oil",
    on: "2026-11-17",
  },
];

export function createErpState(): ErpState {
  const vehicles = createVehicles();
  const sales = createSalesRecords(vehicles);
  const suppliers = createSupplierRecords();
  const newestFirst = <Item extends { issuedOn: IsoDate }>(a: Item, b: Item) =>
    b.issuedOn.localeCompare(a.issuedOn);

  return {
    vehicles,
    invoices: [...sales.invoices, ...suppliers.invoices].sort(newestFirst),
    transactions: [...sales.transactions, ...suppliers.transactions].sort(
      (a, b) => b.bookedOn.localeCompare(a.bookedOn),
    ),
    parts: PARTS.map(({ id, sku, name, bin, minimum, unitCost }) => ({
      id,
      sku,
      name,
      bin,
      minimum,
      unitCost,
    })),
    movements: createMovements(),
    workOrders: WORK_ORDERS,
    activity: ACTIVITY,
  };
}

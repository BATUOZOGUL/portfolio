import { addDays, DEMO_TODAY, type IsoDate } from "@/lib/dates";
import type { Cents } from "@/lib/money";
import { createRandom } from "@/lib/random";
import { demandDistribution, sampleDemand } from "./sampling";

/** The planner treats a year as 52 whole weeks. */
export const WEEKS_PER_YEAR = 52;
const HISTORY_WEEKS = 3 * WEEKS_PER_YEAR;

/** Pieces on their way. They arrive at the start of a week, 0 is this week. */
export interface Delivery {
  quantity: number;
  week: number;
}

export interface PlannedPart {
  id: string;
  name: string;
  supplier: string;
  unitCost: Cents;
  leadTimeWeeks: number;
  packSize: number;
  stock: number;
  incoming: Delivery[];
  /** Pieces used per week, oldest first. The last entry is last week. */
  demand: number[];
}

interface DemandShape {
  weeklyMean: number;
  /** Size of the yearly swing, from 0 (none) to 1. */
  swing?: number;
  /** Week of the year with the highest use. */
  peakWeek?: number;
  /** Growth per year, 0.2 means 20 percent. */
  growth?: number;
  /** Chance that the part is used at all in a week. */
  chanceOfUse?: number;
}

type PartSeed = Omit<PlannedPart, "demand"> & { shape: DemandShape };

const PART_SEEDS: PartSeed[] = [
  {
    id: "oil-filter",
    name: "Oil filter",
    supplier: "Noordlicht Parts",
    unitCost: 640,
    leadTimeWeeks: 1,
    packSize: 10,
    stock: 11,
    incoming: [],
    shape: { weeklyMean: 7, swing: 0.35, peakWeek: 14 },
  },
  {
    id: "front-tyre",
    name: "Front tyre 120/70",
    supplier: "Noordlicht Parts",
    unitCost: 9_450,
    leadTimeWeeks: 2,
    packSize: 2,
    stock: 9,
    incoming: [],
    shape: { weeklyMean: 3, swing: 0.8, peakWeek: 15 },
  },
  {
    id: "brake-pads",
    name: "Brake pads, front",
    supplier: "Noordlicht Parts",
    unitCost: 2_180,
    leadTimeWeeks: 2,
    packSize: 4,
    stock: 19,
    incoming: [{ quantity: 8, week: 1 }],
    shape: { weeklyMean: 4 },
  },
  {
    id: "battery",
    name: "Battery 12 V",
    supplier: "Halvorsen Bikes",
    unitCost: 5_890,
    leadTimeWeeks: 3,
    packSize: 1,
    stock: 5,
    incoming: [{ quantity: 2, week: 1 }],
    shape: { weeklyMean: 2.2, swing: 0.75, peakWeek: 4 },
  },
  {
    id: "chain-kit",
    name: "Chain and sprocket kit",
    supplier: "Halvorsen Bikes",
    unitCost: 11_200,
    leadTimeWeeks: 3,
    packSize: 1,
    stock: 4,
    incoming: [],
    shape: { weeklyMean: 1.1, growth: 0.45 },
  },
  {
    id: "clutch-plates",
    name: "Clutch plate set",
    supplier: "Halvorsen Bikes",
    unitCost: 13_400,
    leadTimeWeeks: 4,
    packSize: 1,
    stock: 3,
    incoming: [],
    shape: { weeklyMean: 1.5, chanceOfUse: 0.14 },
  },
  {
    id: "spark-plug",
    name: "Spark plug",
    supplier: "Rookmaker Tools",
    unitCost: 890,
    leadTimeWeeks: 1,
    packSize: 12,
    stock: 38,
    incoming: [],
    shape: { weeklyMean: 9, swing: 0.25, peakWeek: 13 },
  },
  {
    id: "fork-seals",
    name: "Fork seal set",
    supplier: "Rookmaker Tools",
    unitCost: 3_150,
    leadTimeWeeks: 2,
    packSize: 2,
    stock: 6,
    incoming: [],
    shape: { weeklyMean: 2, chanceOfUse: 0.3 },
  },
];

/** Monday of a week counted from today: -1 is last week, 0 is this week. */
export function weekStart(offset: number): IsoDate {
  return addDays(DEMO_TODAY, offset * 7);
}

/** Week of the year from 0 to 51 for the same offset. */
function weekOfYear(offset: number): number {
  const date = weekStart(offset);
  const start = Date.parse(`${date.slice(0, 4)}-01-01T00:00:00Z`);
  const days = (Date.parse(`${date}T00:00:00Z`) - start) / 86_400_000;
  return Math.min(WEEKS_PER_YEAR - 1, Math.floor(days / 7));
}

function createDemand(shape: DemandShape, seed: number): number[] {
  const random = createRandom(seed);
  const { weeklyMean, swing = 0, peakWeek = 0 } = shape;
  const { growth = 0, chanceOfUse = 1 } = shape;

  return Array.from({ length: HISTORY_WEEKS }, (_, index) => {
    const offset = index - HISTORY_WEEKS;
    const angle =
      ((weekOfYear(offset) - peakWeek) / WEEKS_PER_YEAR) * 2 * Math.PI;
    const season = 1 + swing * Math.cos(angle);
    const trend = (1 + growth) ** (index / WEEKS_PER_YEAR);
    if (random.next() >= chanceOfUse) return 0;
    return sampleDemand(
      demandDistribution(weeklyMean * season * trend),
      random.next,
    );
  });
}

/** All parts, or only the ones with the given ids. */
export function createPlannedParts(ids?: readonly string[]): PlannedPart[] {
  return PART_SEEDS.flatMap(({ shape, ...part }, index) =>
    ids && !ids.includes(part.id)
      ? []
      : [{ ...part, demand: createDemand(shape, 4_100 + index) }],
  );
}

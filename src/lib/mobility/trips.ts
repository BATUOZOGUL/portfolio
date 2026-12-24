import { addDays, DEMO_TODAY, type IsoDate } from "@/lib/dates";
import { createRandom } from "@/lib/random";

export const DRIVING_PATTERNS = ["Urban", "Rural", "Motorway"] as const;
export type DrivingPattern = (typeof DRIVING_PATTERNS)[number];

export interface TestVehicle {
  id: string;
  name: string;
  fuel: "Petrol" | "Diesel";
  /** Invented combined reference value, in litres per 100 km. */
  referenceConsumption: number;
}

export interface Trip {
  id: string;
  vehicleId: string;
  pattern: DrivingPattern;
  drivenOn: IsoDate;
  distanceKm: number;
  fuelLitres: number;
}

/** Commonly used approximations for CO₂ from burning one litre of fuel. */
export const CO2_KG_PER_LITRE = { Petrol: 2.31, Diesel: 2.68 } as const;

export const TEST_VEHICLES: readonly TestVehicle[] = [
  {
    id: "hatch",
    name: "Small hatchback",
    fuel: "Petrol",
    referenceConsumption: 5.2,
  },
  {
    id: "estate",
    name: "Diesel estate",
    fuel: "Diesel",
    referenceConsumption: 4.9,
  },
  {
    id: "van",
    name: "Delivery van",
    fuel: "Diesel",
    referenceConsumption: 7.4,
  },
];

const PATTERN_PROFILE: Record<
  DrivingPattern,
  { factor: number; minKm: number; maxKm: number }
> = {
  Urban: { factor: 1.32, minKm: 3, maxKm: 18 },
  Rural: { factor: 1.02, minKm: 12, maxKm: 60 },
  Motorway: { factor: 1.14, minKm: 40, maxKm: 190 },
};

const TRIP_COUNT = 180;
export const PERIOD_WEEKS = 12;

/** Synthetic trips. They are not measurements and support no conclusion. */
export function createTrips(): Trip[] {
  const random = createRandom(512);
  return Array.from({ length: TRIP_COUNT }, (_, index) => {
    const vehicle = random.pick(TEST_VEHICLES);
    const pattern = random.pick(DRIVING_PATTERNS);
    const { factor, minKm, maxKm } = PATTERN_PROFILE[pattern];
    const distanceKm = random.integer(minKm, maxKm);
    const variation = 0.88 + random.next() * 0.28;
    const consumption = vehicle.referenceConsumption * factor * variation;
    return {
      id: `trip-${index + 1}`,
      vehicleId: vehicle.id,
      pattern,
      drivenOn: addDays(DEMO_TODAY, -random.integer(0, PERIOD_WEEKS * 7 - 1)),
      distanceKm,
      fuelLitres: Math.round(distanceKm * consumption) / 100,
    };
  });
}

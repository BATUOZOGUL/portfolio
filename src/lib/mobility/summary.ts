import { addDays, daysBetween, DEMO_TODAY } from "@/lib/dates";
import {
  CO2_KG_PER_LITRE,
  DRIVING_PATTERNS,
  type DrivingPattern,
  PERIOD_WEEKS,
  TEST_VEHICLES,
  type TestVehicle,
  type Trip,
} from "./trips";

export interface TripFilter {
  vehicleId: string | null;
  pattern: DrivingPattern | null;
}

export function filterTrips(
  trips: readonly Trip[],
  filter: TripFilter,
): Trip[] {
  return trips.filter(
    (trip) =>
      (!filter.vehicleId || trip.vehicleId === filter.vehicleId) &&
      (!filter.pattern || trip.pattern === filter.pattern),
  );
}

function vehicleOf(trip: Trip): TestVehicle {
  const vehicle = TEST_VEHICLES.find(({ id }) => id === trip.vehicleId);
  if (!vehicle) throw new Error(`Unknown vehicle: ${trip.vehicleId}`);
  return vehicle;
}

export function co2Of(trip: Trip): number {
  return trip.fuelLitres * CO2_KG_PER_LITRE[vehicleOf(trip).fuel];
}

export interface TripSummary {
  tripCount: number;
  distanceKm: number;
  fuelLitres: number;
  co2Kg: number;
  /** Distance-weighted. Averaging per-trip values would overweight short trips. */
  litresPer100Km: number | null;
  gramsPerKm: number | null;
  /** The reference values, weighted by the same distances. */
  referencePer100Km: number | null;
}

export function summariseTrips(trips: readonly Trip[]): TripSummary {
  const total = (valueOf: (trip: Trip) => number) =>
    trips.reduce((sum, trip) => sum + valueOf(trip), 0);

  const distanceKm = total((trip) => trip.distanceKm);
  const fuelLitres = total((trip) => trip.fuelLitres);
  const co2Kg = total(co2Of);
  const referenceLitres = total(
    (trip) => (trip.distanceKm * vehicleOf(trip).referenceConsumption) / 100,
  );
  const hasDistance = distanceKm > 0;

  return {
    tripCount: trips.length,
    distanceKm,
    fuelLitres,
    co2Kg,
    litresPer100Km: hasDistance ? (fuelLitres / distanceKm) * 100 : null,
    gramsPerKm: hasDistance ? (co2Kg / distanceKm) * 1000 : null,
    referencePer100Km: hasDistance
      ? (referenceLitres / distanceKm) * 100
      : null,
  };
}

export function consumptionByPattern(trips: readonly Trip[]) {
  return DRIVING_PATTERNS.map((pattern) => {
    const summary = summariseTrips(trips.filter((t) => t.pattern === pattern));
    return {
      pattern,
      measured: summary.litresPer100Km,
      reference: summary.referencePer100Km,
    };
  }).filter((row) => row.measured !== null);
}

export function co2ByWeek(trips: readonly Trip[]) {
  const start = addDays(DEMO_TODAY, -(PERIOD_WEEKS * 7 - 1));
  return Array.from({ length: PERIOD_WEEKS }, (_, week) => ({
    weekStart: addDays(start, week * 7),
    co2Kg: trips
      .filter((t) => Math.floor(daysBetween(start, t.drivenOn) / 7) === week)
      .reduce((sum, trip) => sum + co2Of(trip), 0),
  }));
}

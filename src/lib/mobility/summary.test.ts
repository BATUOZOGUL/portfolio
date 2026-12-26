import { describe, expect, it } from "vitest";
import {
  co2ByWeek,
  consumptionByPattern,
  filterTrips,
  summariseTrips,
} from "./summary";
import { createTrips, type Trip } from "./trips";

const trips = createTrips();

describe("trip summary", () => {
  it("weights consumption by distance", () => {
    const pair: Trip[] = [
      {
        id: "1",
        vehicleId: "hatch",
        pattern: "Urban",
        drivenOn: "2026-11-01",
        distanceKm: 10,
        fuelLitres: 1,
      },
      {
        id: "2",
        vehicleId: "hatch",
        pattern: "Motorway",
        drivenOn: "2026-11-01",
        distanceKm: 190,
        fuelLitres: 9,
      },
    ];
    expect(summariseTrips(pair).litresPer100Km).toBeCloseTo(5);
  });

  it("has no average without trips", () => {
    expect(summariseTrips([])).toMatchObject({
      tripCount: 0,
      litresPer100Km: null,
    });
    expect(consumptionByPattern([])).toEqual([]);
  });

  it("filters by vehicle and pattern", () => {
    const filtered = filterTrips(trips, { vehicleId: "van", pattern: "Urban" });
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every((t) => t.vehicleId === "van" && t.pattern === "Urban"),
    ).toBe(true);
  });

  it("assigns every trip to a week", () => {
    const weekly = co2ByWeek(trips).reduce((sum, week) => sum + week.co2Kg, 0);
    expect(weekly).toBeCloseTo(summariseTrips(trips).co2Kg);
  });
});

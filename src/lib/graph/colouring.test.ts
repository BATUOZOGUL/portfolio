import { describe, expect, it } from "vitest";
import {
  countColours,
  findConflicts,
  nextDsaturStep,
  solveInOrder,
  solveWithDsatur,
} from "./colouring";
import { GRAPH_PRESETS } from "./presets";

describe("graph presets", () => {
  it.each(GRAPH_PRESETS.map((preset) => [preset.id, preset.graph] as const))(
    "%s only has edges between existing, different nodes",
    (_, graph) => {
      const ids = new Set(graph.nodes.map(({ id }) => id));
      for (const [from, to] of graph.edges) {
        expect(ids).toContain(from);
        expect(ids).toContain(to);
        expect(from).not.toBe(to);
      }
    },
  );
});

describe("colouring", () => {
  it.each([
    ["timetable", 3],
    ["petersen", 3],
    ["wheel", 4],
    ["order", 2],
  ])("colours %s validly with %i colours", (id, colourCount) => {
    const { graph } = GRAPH_PRESETS.find((preset) => preset.id === id)!;
    const colouring = solveWithDsatur(graph);
    expect(Object.keys(colouring)).toHaveLength(graph.nodes.length);
    expect(findConflicts(graph, colouring)).toEqual([]);
    expect(countColours(colouring)).toBe(colourCount);
  });

  it("needs a colour more when a simple algorithm meets a bad order", () => {
    const { graph } = GRAPH_PRESETS.find(({ id }) => id === "order")!;
    const colouring = solveInOrder(graph);
    expect(findConflicts(graph, colouring)).toEqual([]);
    expect(countColours(colouring)).toBe(3);
  });

  it("reports the edge between two nodes with the same colour", () => {
    const { graph } = GRAPH_PRESETS[0];
    expect(findConflicts(graph, { Alg: 0, Stat: 0, ML: 1 })).toEqual([
      ["Alg", "Stat"],
    ]);
  });

  it("stops when every node has a colour", () => {
    const { graph } = GRAPH_PRESETS[2];
    expect(nextDsaturStep(graph, solveWithDsatur(graph))).toBeNull();
  });
});

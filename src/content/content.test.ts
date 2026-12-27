import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  architectureConcepts,
  architectureEdges,
  architectureNodes,
} from "./architecture";
import { entities, entityEdges } from "./database";
import { LAB_RESULTS, LAB_SETUP } from "./lab";
import { profile } from "./profile";
import { getProject, projects } from "./projects";

describe("content", () => {
  it("has a page for every project", () => {
    for (const { slug } of projects) {
      expect(existsSync(`src/app/(site)/projects/${slug}/page.tsx`)).toBe(true);
    }
  });

  it("ships the CV that the site links to", () => {
    expect(existsSync(`public${profile.cvPath}`)).toBe(true);
  });

  it("describes every measured accident and claims what was measured", () => {
    for (const { accident, ledgerWrong } of LAB_RESULTS) {
      expect(accident).toBeTruthy();
      // The page says that the ledger never ended with wrong books.
      expect(ledgerWrong).toBe(0);
    }
    expect(LAB_SETUP.rounds).toBe(640);
    const usualWrong = LAB_RESULTS.reduce(
      (total, result) => total + result.usualWrong,
      0,
    );
    const { result } = getProject("payout-ledger").brief;
    expect(result).toContain(`${LAB_SETUP.rounds} rounds`);
    expect(result).toContain(`wrong in ${usualWrong},`);
  });

  it.each([
    ["architecture", architectureNodes, architectureEdges],
    ["database", entities, entityEdges],
  ])("only connects existing nodes in the %s diagram", (_, nodes, edges) => {
    const ids = nodes.map(({ id }) => id as string);
    for (const { from, to } of edges) {
      expect(ids).toContain(from);
      expect(ids).toContain(to);
    }
  });

  it("ties every engineering concept to a component", () => {
    const ids = architectureNodes.map(({ id }) => id);
    for (const { nodeIds } of architectureConcepts) {
      expect(nodeIds.length).toBeGreaterThan(0);
      for (const id of nodeIds) expect(ids).toContain(id);
    }
  });
});

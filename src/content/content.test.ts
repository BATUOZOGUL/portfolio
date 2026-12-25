import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  architectureConcepts,
  architectureEdges,
  architectureNodes,
} from "./architecture";
import { entities, entityEdges } from "./database";
import { profile } from "./profile";
import { projects } from "./projects";
import { skillGroups } from "./skills";

describe("content", () => {
  it("links skills to projects that exist", () => {
    const slugs = projects.map(({ slug }) => slug as string);
    for (const { project } of skillGroups.flatMap(({ skills }) => skills)) {
      if (project) expect(slugs).toContain(project);
    }
  });

  it("has a page for every project", () => {
    for (const { slug } of projects) {
      expect(existsSync(`src/app/(site)/projects/${slug}/page.tsx`)).toBe(true);
    }
  });

  it("ships the CV that the site links to", () => {
    expect(existsSync(`public${profile.cvPath}`)).toBe(true);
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

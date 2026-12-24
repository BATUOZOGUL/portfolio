"use client";

import { useState } from "react";
import {
  architectureConcepts,
  architectureEdges,
  architectureNodes,
} from "@/content/architecture";
import { cn } from "@/lib/cn";
import { connectedIds, NodeDiagram } from "./node-diagram";

type Selection =
  { type: "node"; id: string } | { type: "concept"; name: string };

export function ArchitectureExplorer() {
  const [selection, setSelection] = useState<Selection>({
    type: "node",
    id: "services",
  });

  const node =
    selection.type === "node"
      ? architectureNodes.find(({ id }) => id === selection.id)
      : undefined;
  const concept =
    selection.type === "concept"
      ? architectureConcepts.find(({ name }) => name === selection.name)
      : undefined;
  const highlightedIds = node
    ? connectedIds(node.id, architectureEdges)
    : (concept?.nodeIds ?? []);

  return (
    <div className="grid gap-8">
      <div className="grid panel lg:grid-cols-[1fr_20rem]">
        <NodeDiagram
          label="Conceptual system architecture"
          nodes={architectureNodes}
          edges={architectureEdges}
          selectedId={node?.id ?? null}
          highlightedIds={highlightedIds}
          onSelect={(id) => setSelection({ type: "node", id })}
          className="h-[30rem] md:h-[27rem]"
        />
        <div
          aria-live="polite"
          className="border-t border-line bg-raised p-6 max-lg:rounded-b-panel lg:rounded-r-panel lg:border-t-0 lg:border-l"
        >
          {node ? (
            <>
              <h3 className="text-xl heading">{node.label}</h3>
              <p className="mt-3">{node.responsibility}</p>
              <p className="mt-4 text-ink-soft">{node.reason}</p>
            </>
          ) : null}
          {concept ? (
            <>
              <h3 className="text-xl heading">{concept.name}</h3>
              <p className="mt-3">{concept.explanation}</p>
              <p className="mt-4 text-ink-soft">
                The highlighted components share this responsibility.
              </p>
            </>
          ) : null}
        </div>
      </div>

      <div>
        <h3 className="heading">Or start from an engineering concern</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {architectureConcepts.map(({ name }) => {
            const isSelected = concept?.name === name;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelection({ type: "concept", name })}
                  className={cn(
                    "min-h-10 rounded-control border px-3.5 text-sm transition-colors",
                    isSelected
                      ? "border-accent text-ink"
                      : "border-line-strong text-ink-soft hover:border-ink-soft hover:text-ink",
                  )}
                >
                  {name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { entities, entityEdges } from "@/content/database";
import { connectedIds, NodeDiagram } from "./node-diagram";

export function DatabaseExplorer() {
  const [selectedId, setSelectedId] = useState("payment_allocation");
  const entity = entities.find(({ id }) => id === selectedId) ?? entities[0];

  return (
    <div className="panel">
      <NodeDiagram
        label="Conceptual database relationships"
        nodes={entities}
        edges={entityEdges}
        selectedId={entity.id}
        highlightedIds={connectedIds(entity.id, entityEdges)}
        onSelect={setSelectedId}
        className="h-[26rem] md:h-72"
        monospace
      />
      <div
        aria-live="polite"
        className="grid gap-6 rounded-b-panel border-t border-line bg-raised p-6 md:grid-cols-2 md:gap-10"
      >
        <div>
          <h3 className="font-mono text-lg font-medium">{entity.label}</h3>
          <p className="mt-3 text-ink-soft">{entity.description}</p>
        </div>
        <table className="w-full self-start text-left font-mono text-[0.8125rem]">
          <caption className="sr-only">Columns of {entity.label}</caption>
          <thead className="sr-only">
            <tr>
              <th>Column</th>
              <th>Type</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {entity.columns.map((column) => (
              <tr
                key={column.name}
                className="border-b border-line last:border-0"
              >
                <th scope="row" className="py-2 pr-3 font-medium break-all">
                  {column.name}
                </th>
                <td className="py-2 pr-3 text-ink-soft">{column.type}</td>
                <td className="py-2 text-ink-soft">{column.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

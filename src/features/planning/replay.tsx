"use client";

import { useMemo } from "react";
import { formatEuro } from "@/lib/money";
import type { PlanSettings } from "@/lib/planning/order";
import type { PlannedPart } from "@/lib/planning/parts";
import { replayYear } from "@/lib/planning/replay";
import { METHODS } from "./methods";
import { ReplayChart } from "./planner-charts";

export function Replay({
  part,
  settings,
}: {
  part: PlannedPart;
  settings: PlanSettings;
}) {
  const replay = useMemo(() => replayYear(part, settings), [part, settings]);
  const rows = [
    { name: "Planner", result: replay.planner },
    { name: `Fixed level of ${replay.fixedLevel}`, result: replay.fixed },
  ];

  return (
    <section className="grid gap-x-10 gap-y-8 xl:grid-cols-2">
      <div>
        <h3 className="heading">Would it have worked last year?</h3>
        <p className="mt-1 text-sm text-ink-soft">
          Both rules start with the same stock and meet the same demand. The
          planner only sees the weeks before each decision. The fixed level is
          one and a half times the average use of the year before.
        </p>
        <div
          className="mt-4 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Results of both rules"
        >
          <table className="w-full text-left text-sm">
            <thead className="text-ink-soft">
              <tr className="border-b border-line">
                <th className="py-2 pr-3 font-normal">Rule</th>
                <th className="py-2 pr-3 text-right font-normal">
                  Weeks short
                </th>
                <th className="py-2 pr-3 text-right font-normal">
                  Pieces short
                </th>
                <th className="py-2 text-right font-normal">
                  Average stock value
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map(({ name, result }) => (
                <tr key={name} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    {name}
                  </th>
                  <td className="py-2 pr-3 text-right">{result.weeksShort}</td>
                  <td className="py-2 pr-3 text-right">{result.piecesShort}</td>
                  <td className="py-2 text-right">
                    {formatEuro(
                      Math.round(result.averageStock * part.unitCost),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          Method before the year started: {METHODS[replay.method].name}.
          Generated data, so this shows how the rules behave and proves no
          saving.
        </p>
      </div>
      <ReplayChart replay={replay} />
    </section>
  );
}

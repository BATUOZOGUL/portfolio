"use client";

import dynamic from "next/dynamic";
import { WhenNear } from "@/components/ui/when-near";

function Reserved() {
  return (
    <div role="status" className="h-96">
      <span className="sr-only">Loading the planner preview</span>
    </div>
  );
}

const PlannerTeaser = dynamic(
  () =>
    import("@/features/planning/planner-teaser").then((m) => m.PlannerTeaser),
  { ssr: false, loading: Reserved },
);

export function PlannerFigure() {
  return (
    <div className="panel p-5 md:p-7">
      <WhenNear distance={600} fallback={<Reserved />}>
        <PlannerTeaser />
      </WhenNear>
    </div>
  );
}

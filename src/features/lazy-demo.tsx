"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { WhenNear } from "@/components/ui/when-near";
import type { ProjectSlug } from "@/content/projects";

function DemoSkeleton() {
  return (
    <div role="status" className="h-[42rem] overflow-clip panel">
      <span className="sr-only">Loading the demonstration</span>
      <div className="h-16 border-b border-line bg-raised" />
      <div className="grid animate-[skeleton_1.6s_ease-in-out_infinite] gap-5 p-6">
        <div className="h-10 w-2/3 rounded-control bg-surface-hover" />
        <div className="h-20 rounded-control bg-surface-hover" />
        <div className="grid grid-cols-2 gap-5">
          <div className="h-64 rounded-control bg-surface-hover" />
          <div className="h-64 rounded-control bg-surface-hover" />
        </div>
      </div>
    </div>
  );
}

const DEMOS = {
  "dealership-erp": dynamic(
    () => import("./erp/erp-demo").then((m) => m.ErpDemo),
    {
      ssr: false,
      loading: DemoSkeleton,
    },
  ),
  "document-intelligence": dynamic(
    () => import("./documents/document-demo").then((m) => m.DocumentDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  "financial-reconciliation": dynamic(
    () =>
      import("./reconciliation/reconciliation-demo").then(
        (m) => m.ReconciliationDemo,
      ),
    { ssr: false, loading: DemoSkeleton },
  ),
  "mobility-data-analysis": dynamic(
    () => import("./mobility/mobility-demo").then((m) => m.MobilityDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  "graph-colouring": dynamic(
    () => import("./graph/graph-demo").then((m) => m.GraphDemo),
    {
      ssr: false,
      loading: DemoSkeleton,
    },
  ),
  "breast-cancer-classification": dynamic(
    () =>
      import("./classification/threshold-demo").then((m) => m.ThresholdDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  "payout-ledger": dynamic(
    () => import("./collision/collision-demo").then((m) => m.CollisionDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  "parts-planner": dynamic(
    () => import("./planning/parts-planner").then((m) => m.PartsPlanner),
    { ssr: false, loading: DemoSkeleton },
  ),
  "scania-machine-learning": dynamic(
    () => import("./lupi/lupi-diagram").then((m) => m.LupiDiagram),
    { ssr: false, loading: DemoSkeleton },
  ),
} satisfies Record<ProjectSlug, ComponentType>;

/** Loads a demonstration shortly before it scrolls into view. */
export function LazyDemo({ slug }: { slug: ProjectSlug }) {
  const Demo = DEMOS[slug];
  return (
    <ErrorBoundary subject="demonstration">
      <WhenNear distance={800} fallback={<DemoSkeleton />}>
        <Demo />
      </WhenNear>
    </ErrorBoundary>
  );
}

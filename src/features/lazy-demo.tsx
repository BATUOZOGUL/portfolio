"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";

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
  erp: dynamic(() => import("./erp/erp-demo").then((m) => m.ErpDemo), {
    ssr: false,
    loading: DemoSkeleton,
  }),
  documents: dynamic(
    () => import("./documents/document-demo").then((m) => m.DocumentDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  reconciliation: dynamic(
    () =>
      import("./reconciliation/reconciliation-demo").then(
        (m) => m.ReconciliationDemo,
      ),
    { ssr: false, loading: DemoSkeleton },
  ),
  mobility: dynamic(
    () => import("./mobility/mobility-demo").then((m) => m.MobilityDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
  graph: dynamic(() => import("./graph/graph-demo").then((m) => m.GraphDemo), {
    ssr: false,
    loading: DemoSkeleton,
  }),
  threshold: dynamic(
    () =>
      import("./classification/threshold-demo").then((m) => m.ThresholdDemo),
    { ssr: false, loading: DemoSkeleton },
  ),
};

/** Loads a demonstration shortly before it scrolls into view. */
export function LazyDemo({ name }: { name: keyof typeof DEMOS }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const Demo = DEMOS[name];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px" },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      <ErrorBoundary subject="demonstration">
        {isNear ? <Demo /> : <DemoSkeleton />}
      </ErrorBoundary>
    </div>
  );
}

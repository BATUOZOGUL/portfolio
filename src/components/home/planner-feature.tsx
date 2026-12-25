"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { WhenNear } from "@/components/ui/when-near";
import { getProject } from "@/content/projects";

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

export function PlannerFeature() {
  const project = getProject("parts-planner");

  return (
    <article className="grid overflow-clip panel lg:grid-cols-[5fr_7fr]">
      <div className="flex flex-col p-6 md:p-8">
        <h3 className="text-3xl display">{project.title}</h3>
        <p className="mt-4 text-lg text-ink-soft">{project.summary}</p>
        <p className="mt-4 text-sm text-ink-soft">
          Made for this portfolio, with generated data. It joins the two sides
          of my work: business software and data science.
        </p>
        <div className="mt-auto flex flex-wrap gap-3 pt-8">
          <Link href={`/demo/${project.slug}`} className={buttonClass()}>
            Open the planner
          </Link>
          <Link
            href={`/projects/${project.slug}`}
            className={buttonClass("secondary")}
          >
            How it works
          </Link>
        </div>
      </div>
      <div className="border-line bg-raised p-6 max-lg:border-t md:p-8 lg:border-l">
        <WhenNear distance={600} fallback={<Reserved />}>
          <PlannerTeaser />
        </WhenNear>
      </div>
    </article>
  );
}

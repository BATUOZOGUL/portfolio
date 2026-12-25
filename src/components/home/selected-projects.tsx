import Link from "next/link";
import type { ReactNode } from "react";
import { GRAPH_PRESETS } from "@/lib/graph/presets";
import { solveWithDsatur } from "@/lib/graph/colouring";
import { describeKind, getProject, type ProjectSlug } from "@/content/projects";
import { createTrips } from "@/lib/mobility/trips";
import { consumptionByPattern } from "@/lib/mobility/summary";
import { createScoredCases } from "@/lib/classification/threshold";

const NODE_FILLS = ["fill-series-1", "fill-series-2", "fill-series-3"];

/** Each figure is drawn from the same data as the demonstration it links to. */
function GraphFigure() {
  const { graph } = GRAPH_PRESETS[1];
  const colouring = solveWithDsatur(graph);
  const positions = new Map(graph.nodes.map((node) => [node.id, node]));
  return (
    <svg viewBox="30 15 340 310" className="h-40 w-full">
      {graph.edges.map(([from, to]) => {
        const start = positions.get(from);
        const end = positions.get(to);
        if (!start || !end) return null;
        return (
          <line
            key={`${from}-${to}`}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            className="stroke-line-strong"
            strokeWidth={3}
          />
        );
      })}
      {graph.nodes.map(({ id, x, y }) => (
        <circle
          key={id}
          cx={x}
          cy={y}
          r={15}
          className={NODE_FILLS[colouring[id]]}
        />
      ))}
    </svg>
  );
}

function MobilityFigure() {
  const rows = consumptionByPattern(createTrips());
  const maximum = Math.max(...rows.map(({ measured }) => measured ?? 0));
  return (
    <div className="grid h-40 content-center gap-4">
      {rows.map(({ pattern, measured, reference }) => (
        <div
          key={pattern}
          className="grid grid-cols-[5rem_1fr] items-center gap-3 text-sm"
        >
          <span className="text-ink-soft">{pattern}</span>
          <div className="grid gap-0.5">
            <div
              className="h-2.5 rounded-r-[3px] bg-series-1"
              style={{ width: `${((measured ?? 0) / maximum) * 100}%` }}
            />
            <div
              className="h-2.5 rounded-r-[3px] bg-series-2"
              style={{ width: `${((reference ?? 0) / maximum) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ThresholdFigure() {
  return (
    <svg viewBox="0 0 320 130" className="h-40 w-full">
      <line x1="0" x2="320" y1="100" y2="100" className="stroke-line-strong" />
      <line
        x1="160"
        x2="160"
        y1="14"
        y2="116"
        className="stroke-ink-soft"
        strokeDasharray="6 4"
        strokeWidth={1.5}
      />
      {createScoredCases().map(({ id, score, isPositive }) => (
        <circle
          key={id}
          cx={score * 320}
          cy={isPositive ? 42 : 78}
          r={6}
          className={
            isPositive
              ? "fill-series-3 stroke-surface"
              : "fill-series-2 stroke-surface"
          }
          strokeWidth={2}
        />
      ))}
    </svg>
  );
}

function PrivilegedFigure() {
  const columns = [
    { label: "Regular features", training: true, use: true },
    { label: "Privileged features", training: true, use: false },
    { label: "Label", training: true, use: false },
  ];
  return (
    <table className="w-full table-fixed border-separate border-spacing-1.5 text-center text-sm">
      <thead className="text-ink-soft">
        <tr>
          <td />
          {columns.map(({ label }) => (
            <th
              key={label}
              scope="col"
              className="pb-1 align-bottom font-normal"
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {(["training", "use"] as const).map((phase) => (
          <tr key={phase}>
            <th scope="row" className="pr-2 text-left font-medium">
              {phase === "training" ? "While training" : "In use"}
            </th>
            {columns.map((column) => (
              <td
                key={column.label}
                className={
                  column[phase]
                    ? "h-14 rounded-control bg-accent font-medium text-accent-contrast"
                    : "h-14 rounded-control border border-dashed border-line-strong text-ink-soft"
                }
              >
                {column[phase] ? "Known" : "Absent"}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ProjectRow({
  slug,
  children,
}: {
  slug: ProjectSlug;
  children: ReactNode;
}) {
  const project = getProject(slug);
  return (
    <article className="group relative grid gap-x-8 gap-y-4 border-t border-line py-7 sm:grid-cols-[1fr_15rem]">
      <div>
        <h3 className="text-xl heading">
          <Link
            href={`/projects/${slug}`}
            className="transition-colors group-hover:text-accent after:absolute after:inset-0"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-ink-soft">{project.summary}</p>
        <p className="mt-3 text-sm text-ink-soft">
          {describeKind(project)}, {project.organisation}
        </p>
      </div>
      <div aria-hidden>{children}</div>
    </article>
  );
}

export function SelectedProjects() {
  const thesis = getProject("scania-machine-learning");
  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
      <article className="group relative flex flex-col justify-between gap-10 panel p-6 transition-colors hover:border-line-strong md:p-8">
        <div>
          <h3 className="text-3xl display">
            <Link
              href={`/projects/${thesis.slug}`}
              className="transition-colors group-hover:text-accent after:absolute after:inset-0"
            >
              {thesis.title}
            </Link>
          </h3>
          <p className="mt-4 text-lg text-ink-soft">{thesis.summary}</p>
          <p className="mt-4 text-sm text-ink-soft">
            Applied to faults in Scania trucks and to match outcomes in a
            competitive game.
          </p>
        </div>
        <PrivilegedFigure />
      </article>
      <div className="[&>article:last-child]:border-b">
        <ProjectRow slug="mobility-data-analysis">
          <MobilityFigure />
        </ProjectRow>
        <ProjectRow slug="graph-colouring">
          <GraphFigure />
        </ProjectRow>
        <ProjectRow slug="breast-cancer-classification">
          <ThresholdFigure />
        </ProjectRow>
      </div>
    </div>
  );
}

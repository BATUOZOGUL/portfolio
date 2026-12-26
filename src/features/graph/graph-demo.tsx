"use client";

import { Eraser, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import {
  type Colouring,
  countColours,
  findConflicts,
  nextDsaturStep,
  type NodeId,
  solveInOrder,
  solveWithDsatur,
} from "@/lib/graph/colouring";
import { GRAPH_PRESETS } from "@/lib/graph/presets";

/** Conflicts are also drawn as thick edges and written out, not only coloured. */
const COLOURS = [
  { name: "Teal", fill: "var(--series-1)" },
  { name: "Blue", fill: "var(--series-2)" },
  { name: "Orange", fill: "var(--series-3)" },
  { name: "Grey", fill: "#8792a5" },
];

export function GraphDemo() {
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id);
  const [colouring, setColouring] = useState<Colouring>({});
  const [brush, setBrush] = useState<number | null>(0);
  const [note, setNote] = useState("");

  const preset =
    GRAPH_PRESETS.find(({ id }) => id === presetId) ?? GRAPH_PRESETS[0];
  const { graph } = preset;
  const positions = new Map(graph.nodes.map((node) => [node.id, node]));
  const conflicts = findConflicts(graph, colouring);
  const conflictNodes = new Set(conflicts.flat());
  const colouredCount = Object.keys(colouring).length;
  const isComplete = colouredCount === graph.nodes.length;
  const bestKnown = countColours(solveWithDsatur(graph));

  function openPreset(id: string) {
    setPresetId(id);
    setColouring({});
    setNote("");
  }

  function paint(nodeId: NodeId) {
    const next = { ...colouring };
    if (brush === null || next[nodeId] === brush) delete next[nodeId];
    else next[nodeId] = brush;
    setColouring(next);
    setNote("");
  }

  function takeStep() {
    const step = nextDsaturStep(graph, colouring);
    if (!step) return;
    if (step.colour >= COLOURS.length) {
      setNote(
        `${step.nodeId} has neighbours in every colour. Erase one of them first.`,
      );
      return;
    }
    setColouring({ ...colouring, [step.nodeId]: step.colour });
    setNote(
      step.saturation === 0
        ? `${step.nodeId} has the most neighbours, so it goes first and gets ${COLOURS[step.colour].name.toLowerCase()}.`
        : `${step.nodeId} already sees ${step.saturation} different ${step.saturation === 1 ? "colour" : "colours"}, the most of all open nodes. It gets the first free one: ${COLOURS[step.colour].name.toLowerCase()}.`,
    );
  }

  return (
    <DemoFrame
      title="Colour a graph"
      notice="Educational reconstruction for this portfolio. It is not the original coursework."
      actions={
        <Button
          variant="secondary"
          size="small"
          onClick={() => openPreset(presetId)}
        >
          <RotateCcw size={15} aria-hidden /> Clear colours
        </Button>
      }
    >
      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        <div className="border-line p-4 max-lg:border-b md:p-6 lg:border-r">
          <Segmented
            label="Graph"
            value={presetId}
            onChange={openPreset}
            options={GRAPH_PRESETS.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
          />
          <svg
            viewBox="20 10 360 345"
            role="group"
            aria-label={preset.name}
            className="mt-4 w-full max-lg:max-h-[26rem]"
          >
            {graph.edges.map((edge) => {
              const [from, to] = edge;
              const start = positions.get(from);
              const end = positions.get(to);
              if (!start || !end) return null;
              const isConflict = conflicts.includes(edge);
              return (
                <line
                  key={`${from}-${to}`}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  strokeWidth={isConflict ? 5 : 1.5}
                  className={isConflict ? "stroke-bad" : "stroke-line-strong"}
                />
              );
            })}
            {graph.nodes.map(({ id, x, y }) => {
              const colour = COLOURS[colouring[id]];
              return (
                <g
                  key={id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${id}, ${colour ? colour.name.toLowerCase() : "no colour"}${conflictNodes.has(id) ? ", in conflict" : ""}`}
                  onClick={() => paint(id)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    paint(id);
                  }}
                  className="group cursor-pointer outline-none"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={25}
                    className="fill-transparent stroke-transparent stroke-2 group-focus-visible:stroke-accent"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={20}
                    strokeWidth={conflictNodes.has(id) ? 3 : 1.5}
                    style={{ fill: colour?.fill ?? "var(--surface)" }}
                    className={cn(
                      "transition-[fill] duration-200",
                      conflictNodes.has(id)
                        ? "stroke-bad"
                        : "stroke-line-strong group-hover:stroke-ink",
                    )}
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={cn(
                      "pointer-events-none text-[11px] font-semibold",
                      colour ? "fill-[#07111f]" : "fill-ink",
                    )}
                  >
                    {id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid content-start gap-7 p-4 md:p-6">
          <p className="text-ink-soft">{preset.description}</p>
          <fieldset>
            <legend className="heading">
              Pick a colour, then select nodes
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {COLOURS.map(({ name, fill }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={brush === index}
                  onClick={() => setBrush(index)}
                  className={cn(
                    "flex min-h-10 items-center gap-2 rounded-control border px-3 text-sm",
                    brush === index
                      ? "border-accent"
                      : "border-line-strong text-ink-soft",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-4 rounded-[3px]"
                    style={{ background: fill }}
                  />
                  {name}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={brush === null}
                onClick={() => setBrush(null)}
                className={cn(
                  "flex min-h-10 items-center gap-2 rounded-control border px-3 text-sm",
                  brush === null
                    ? "border-accent"
                    : "border-line-strong text-ink-soft",
                )}
              >
                <Eraser size={16} aria-hidden /> Eraser
              </button>
            </div>
          </fieldset>

          <div
            aria-live="polite"
            className="min-h-28 border-y border-line py-4"
          >
            {conflicts.length > 0 ? (
              <>
                <p className="heading text-bad">
                  {conflicts.length === 1
                    ? "One conflict"
                    : `${conflicts.length} conflicts`}
                </p>
                <ul className="mt-1 text-[0.9375rem]">
                  {conflicts.slice(0, 3).map(([from, to]) => (
                    <li key={`${from}-${to}`}>
                      {from} and {to} are connected and both{" "}
                      {COLOURS[colouring[from]].name.toLowerCase()}.
                    </li>
                  ))}
                </ul>
              </>
            ) : isComplete ? (
              <>
                <p className="heading text-good">
                  Valid with {countColours(colouring)} colours
                </p>
                <p className="mt-1 text-[0.9375rem] text-ink-soft">
                  {countColours(colouring) > bestKnown
                    ? `It also works with ${bestKnown}. Can you find that one?`
                    : "The algorithm does not need fewer for this graph either."}
                </p>
              </>
            ) : (
              <p className="text-ink-soft">
                {colouredCount} of {graph.nodes.length} nodes coloured, no
                conflicts.
              </p>
            )}
            {note ? <p className="mt-2 text-[0.9375rem]">{note}</p> : null}
          </div>

          <div>
            <h3 className="heading">Let the algorithm help</h3>
            <p className="mt-1 text-sm text-ink-soft">
              DSATUR colours the most constrained node first. The simple way
              takes the nodes as they are listed and can end up with more
              colours.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="small"
                disabled={isComplete || conflicts.length > 0}
                onClick={takeStep}
              >
                Next step
              </Button>
              <Button
                size="small"
                variant="secondary"
                onClick={() => {
                  setColouring(solveWithDsatur(graph));
                  setNote("");
                }}
              >
                Solve from scratch
              </Button>
              <Button
                size="small"
                variant="secondary"
                onClick={() => {
                  setColouring(solveInOrder(graph));
                  setNote("");
                }}
              >
                Solve the simple way
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}

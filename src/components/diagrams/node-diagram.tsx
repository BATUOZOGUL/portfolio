"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export interface DiagramNode {
  id: string;
  label: string;
  caption: string;
  /** Centre of the node in percent, for wide screens and for phones. */
  x: number;
  y: number;
  mobileX: number;
  mobileY: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
}

interface NodeDiagramProps {
  label: string;
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
  selectedId: string | null;
  highlightedIds: readonly string[];
  onSelect: (id: string) => void;
  /** Tailwind classes that set the height of the canvas. */
  className?: string;
  monospace?: boolean;
}

function EdgeLayer({
  nodes,
  edges,
  highlightedIds,
  isMobile,
}: Pick<NodeDiagramProps, "nodes" | "edges" | "highlightedIds"> & {
  isMobile: boolean;
}) {
  const positionOf = (id: string) => {
    const node = nodes.find((candidate) => candidate.id === id);
    if (!node) return { x: 0, y: 0 };
    return isMobile
      ? { x: node.mobileX, y: node.mobileY }
      : { x: node.x, y: node.y };
  };

  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn(
        "absolute inset-0 size-full",
        isMobile ? "md:hidden" : "hidden md:block",
      )}
    >
      {edges.map(({ from, to }) => {
        const start = positionOf(from);
        const end = positionOf(to);
        const isActive =
          highlightedIds.includes(from) && highlightedIds.includes(to);
        return (
          <line
            key={`${from}-${to}`}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            vectorEffect="non-scaling-stroke"
            strokeWidth={isActive ? 2 : 1}
            className={cn(
              "transition-[stroke]",
              isActive ? "stroke-accent" : "stroke-line-strong",
            )}
          />
        );
      })}
    </svg>
  );
}

/** Components as real buttons on top of an SVG with their connections. */
export function NodeDiagram({
  label,
  nodes,
  edges,
  selectedId,
  highlightedIds,
  onSelect,
  className,
  monospace = false,
}: NodeDiagramProps) {
  return (
    <div role="group" aria-label={label} className={cn("relative", className)}>
      <EdgeLayer {...{ nodes, edges, highlightedIds }} isMobile={false} />
      <EdgeLayer {...{ nodes, edges, highlightedIds }} isMobile />
      {nodes.map((node) => {
        const isSelected = node.id === selectedId;
        const isHighlighted = highlightedIds.includes(node.id);
        return (
          <button
            key={node.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(node.id)}
            style={
              {
                "--x": `${node.x}%`,
                "--y": `${node.y}%`,
                "--mobile-x": `${node.mobileX}%`,
                "--mobile-y": `${node.mobileY}%`,
              } as CSSProperties
            }
            className={cn(
              "absolute top-(--mobile-y) left-(--mobile-x) w-[44%] -translate-1/2 rounded-control border bg-surface px-3 py-2.5 text-left transition-colors md:top-(--y) md:left-(--x) md:w-[21%]",
              isSelected
                ? "border-accent"
                : isHighlighted
                  ? "border-accent/60"
                  : "border-line-strong hover:border-ink-soft",
            )}
          >
            <span
              className={cn(
                "block leading-tight font-medium",
                monospace
                  ? "font-mono text-[0.7rem] break-words lg:text-[0.8125rem]"
                  : "text-[0.8125rem] lg:text-[0.9375rem]",
              )}
            >
              {node.label}
            </span>
            <span className="mt-0.5 hidden text-xs leading-snug text-ink-soft sm:block">
              {node.caption}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The node itself and everything it is directly connected to. */
export function connectedIds(
  id: string,
  edges: readonly DiagramEdge[],
): string[] {
  return [
    id,
    ...edges.flatMap(({ from, to }) =>
      from === id ? [to] : to === id ? [from] : [],
    ),
  ];
}

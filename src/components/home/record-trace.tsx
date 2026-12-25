"use client";

import { Check, Pause, Play, RotateCcw, TriangleAlert } from "lucide-react";
import { AnimatePresence, useInView } from "motion/react";
import * as m from "motion/react-m";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { INITIAL_REGISTER, SCENARIOS } from "@/lib/documents/scenarios";
import type { ExtractedDocument } from "@/lib/documents/types";
import { validateDocument } from "@/lib/documents/validate";
import { formatEuro, parseEuro } from "@/lib/money";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const STAGES = [
  { id: "document", name: "Documents", question: "What arrived?" },
  { id: "extraction", name: "AI extraction", question: "What does it say?" },
  { id: "validation", name: "Data validation", question: "Can it be right?" },
  { id: "database", name: "PostgreSQL", question: "How is it stored?" },
  {
    id: "applications",
    name: "Business applications",
    question: "Who needs it?",
  },
  {
    id: "insights",
    name: "Operational insights",
    question: "What does it tell us?",
  },
] as const;

const VALIDATION_STAGE = 2;
const STEP_DURATION_MS = 2600;
const CORRECT_TOTAL = "653.40";
const PAYABLES_BEFORE = 214_860;

type Variant = "clean" | "faulty";

const SCENARIO = SCENARIOS.find(({ id }) => id === "total") ?? SCENARIOS[0];

function documentWithTotal(total: string): ExtractedDocument {
  const { fields } = SCENARIO.extracted;
  return {
    ...SCENARIO.extracted,
    fields: { ...fields, total: { ...fields.total, value: total } },
  };
}

function StageView({
  stage,
  document,
  isHeld,
  onCorrect,
}: {
  stage: number;
  document: ExtractedDocument;
  isHeld: boolean;
  onCorrect: () => void;
}) {
  const { fields, lines } = document;
  const total = parseEuro(fields.total.value) ?? 0;

  switch (STAGES[stage].id) {
    case "document":
      return (
        <div className="rounded-tag bg-[#f7f8fa] p-5 text-[0.8125rem] text-[#17202e] shadow-lg">
          <div className="flex justify-between font-semibold">
            <span>{fields.supplier.value}</span>
            <span>Invoice {fields.documentNumber.value}</span>
          </div>
          <ul className="mt-4 border-y border-[#cfd6e0] py-2">
            {lines.map((line) => (
              <li key={line.description} className="flex justify-between py-1">
                <span>
                  {line.quantity} × {line.description}
                </span>
                <span className="tabular-nums">{line.amount}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 tabular-nums">
            <dt>Subtotal</dt>
            <dd className="text-right">{fields.subtotal.value}</dd>
            <dt>VAT {fields.vatRate.value}</dt>
            <dd className="text-right">{fields.vatAmount.value}</dd>
            <dt className="font-semibold">Total</dt>
            <dd className="text-right font-semibold">{fields.total.value}</dd>
          </dl>
        </div>
      );
    case "extraction":
      return (
        <DataRows
          head={["Field", "Value", "Confidence"]}
          rows={[
            ["supplier", fields.supplier.value, "0.97"],
            ["document_number", fields.documentNumber.value, "0.97"],
            ["due_date", fields.dueDate.value, "0.97"],
            ["vat_amount", fields.vatAmount.value, "0.97"],
            ["total", fields.total.value, "0.97"],
          ]}
        />
      );
    case "validation":
      return (
        <div className="grid gap-3">
          <ul className="grid gap-2">
            {validateDocument(document, INITIAL_REGISTER)
              .filter(({ id }) => id !== "confidence" && id !== "lines")
              .map((check) => (
                <li key={check.id} className="flex gap-3 text-sm">
                  {check.passed ? (
                    <Check
                      size={17}
                      aria-label="Passed"
                      className="mt-0.5 shrink-0 text-good"
                    />
                  ) : (
                    <TriangleAlert
                      size={17}
                      aria-label="Failed"
                      className="mt-0.5 shrink-0 text-warn"
                    />
                  )}
                  <span>
                    {check.label}
                    {check.passed ? null : (
                      <span className="block text-ink-soft">
                        {check.detail}
                      </span>
                    )}
                  </span>
                </li>
              ))}
          </ul>
          {isHeld ? (
            <Button
              size="small"
              className="justify-self-start"
              onClick={onCorrect}
            >
              Correct the total
            </Button>
          ) : null}
        </div>
      );
    case "database":
      return (
        <DataRows
          head={["Table", "New row", ""]}
          rows={[
            ["invoice", fields.documentNumber.value, `${total} cents`],
            ["invoice_line", lines[0].description, `× ${lines[0].quantity}`],
            ["invoice_line", lines[1].description, `× ${lines[1].quantity}`],
            ["audit_log", "approved", "by a person"],
          ]}
        />
      );
    case "applications":
      return (
        <DataRows
          head={["Module", "What changed", ""]}
          rows={[
            ["Finance", "Payable, due 18 December", formatEuro(total)],
            ["Parts", lines[0].description, `+${lines[0].quantity}`],
            ["Parts", lines[1].description, `+${lines[1].quantity}`],
          ]}
        />
      );
    case "insights":
      return (
        <div>
          <p className="text-sm text-ink-soft">To pay in December</p>
          <p className="mt-1 text-4xl display">
            {formatEuro(PAYABLES_BEFORE + total)}
          </p>
          <div aria-hidden className="mt-5 flex h-3 gap-0.5">
            <div
              className="rounded-l-[3px] bg-series-2"
              style={{
                width: `${(PAYABLES_BEFORE / (PAYABLES_BEFORE + total)) * 100}%`,
              }}
            />
            <m.div
              className="flex-1 origin-left rounded-r-[3px] bg-series-1"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
          </div>
          <p className="mt-3 text-sm">
            {formatEuro(total)} of it is this invoice, known the day it arrived.
          </p>
        </div>
      );
  }
}

function DataRows({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="w-full text-left text-[0.8125rem]">
      <thead>
        <tr className="border-b border-line text-ink-soft">
          {head.map((cell, index) => (
            <th
              key={index}
              scope="col"
              className="pb-2 font-normal last:text-right"
            >
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="font-mono">
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className="border-b border-line last:border-0">
            {row.map((cell, index) => (
              <td
                key={index}
                className="py-2.5 pr-3 align-top last:pr-0 last:text-right last:whitespace-nowrap"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Follows one invoice through a business system. The checks are the same
 * functions that the document demonstration uses.
 */
export function RecordTrace() {
  const [variant, setVariant] = useState<Variant>("faulty");
  const [isCorrected, setIsCorrected] = useState(false);
  // The panel opens at the moment that needs a person.
  const [stage, setStage] = useState(VALIDATION_STAGE);
  const [isPlaying, setIsPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.4 });
  const prefersReducedMotion = usePrefersReducedMotion();

  const isFaulty = variant === "faulty" && !isCorrected;
  const isHeld = isFaulty && stage === VALIDATION_STAGE;
  const isFinished = stage === STAGES.length - 1;
  const isRunning =
    isPlaying && isInView && !isHeld && !isFinished && !prefersReducedMotion;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(() => setStage(stage + 1), STEP_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isRunning, stage]);

  function restart(nextVariant: Variant) {
    setVariant(nextVariant);
    setIsCorrected(false);
    setStage(0);
    setIsPlaying(true);
  }

  function selectStage(index: number) {
    setIsPlaying(false);
    // A record that fails validation never reaches the later stages.
    setStage(isFaulty ? Math.min(index, VALIDATION_STAGE) : index);
  }

  const document = documentWithTotal(
    isFaulty ? SCENARIO.extracted.fields.total.value : CORRECT_TOTAL,
  );

  return (
    <section
      ref={containerRef}
      aria-label="How one invoice moves through a business system"
      className="overflow-clip panel shadow-panel"
    >
      <header className="flex items-center justify-between gap-2 border-b border-line bg-raised px-4 py-3">
        <Segmented
          label="Which invoice to follow"
          value={variant}
          onChange={restart}
          options={[
            { value: "faulty", label: "Wrong total" },
            { value: "clean", label: "Correct invoice" },
          ]}
        />
        {isFinished || prefersReducedMotion ? (
          <Button variant="quiet" size="small" onClick={() => restart(variant)}>
            <RotateCcw size={15} aria-hidden /> Start again
          </Button>
        ) : (
          <Button
            variant="quiet"
            size="small"
            disabled={isHeld}
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? (
              <Pause size={15} aria-hidden />
            ) : (
              <Play size={15} aria-hidden />
            )}
            <span className="max-sm:sr-only">
              {isPlaying ? "Pause" : "Play"}
            </span>
          </Button>
        )}
      </header>

      <div className="grid sm:grid-cols-[14rem_1fr]">
        <ol className="relative p-3 max-sm:grid max-sm:grid-cols-2 sm:border-r sm:border-line">
          {STAGES.map(({ id, name }, index) => {
            const isCurrent = index === stage;
            const isBlocked = isFaulty && index > VALIDATION_STAGE;
            return (
              <li key={id} className="relative">
                {index > 0 ? (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -top-4 left-[1.1875rem] h-8 w-px transition-colors duration-500 max-sm:hidden",
                      index <= stage ? "bg-accent" : "bg-line-strong",
                    )}
                  />
                ) : null}
                <button
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  disabled={isBlocked}
                  onClick={() => selectStage(index)}
                  className={cn(
                    "relative flex min-h-12 w-full items-center gap-3 rounded-control px-2.5 text-left text-sm leading-tight transition-colors disabled:cursor-not-allowed sm:whitespace-nowrap",
                    isCurrent
                      ? "font-medium text-ink"
                      : "text-ink-soft hover:text-ink",
                    isBlocked && "opacity-55",
                  )}
                >
                  <span
                    aria-hidden
                    className="relative grid size-[1.125rem] shrink-0 place-items-center rounded-[4px] border border-line-strong bg-surface"
                  >
                    {isCurrent ? (
                      <m.span
                        layoutId="record"
                        className={cn(
                          "absolute -inset-px rounded-[4px]",
                          isHeld ? "bg-warn" : "bg-accent",
                        )}
                        transition={{
                          type: "spring",
                          duration: 0.6,
                          bounce: 0.15,
                        }}
                      />
                    ) : null}
                  </span>
                  {name}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="min-h-[21rem] border-line p-5 max-sm:border-t">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={`${variant}-${stage}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
            >
              <h2 className="mb-4 text-lg heading">{STAGES[stage].question}</h2>
              <StageView
                stage={stage}
                document={document}
                isHeld={isHeld}
                onCorrect={() => {
                  setIsCorrected(true);
                  setIsPlaying(true);
                }}
              />
            </m.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 text-sm text-ink-soft">
        {isHeld
          ? "Held for review. Nothing is stored until a person has decided."
          : "Fictional invoice, simplified flow. Select a step to look inside."}
      </p>
    </section>
  );
}

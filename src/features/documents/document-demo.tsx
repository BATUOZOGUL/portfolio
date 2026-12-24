"use client";

import { Check, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Status, type Tone } from "@/components/ui/status";
import { cn } from "@/lib/cn";
import { INITIAL_REGISTER, SCENARIOS } from "@/lib/documents/scenarios";
import type {
  ExtractedDocument,
  ExtractedLine,
  FieldKey,
  RegisteredDocument,
} from "@/lib/documents/types";
import {
  type Check as ValidationCheck,
  CONFIDENCE_THRESHOLD,
  FIELD_LABELS,
  requiredFields,
  validateDocument,
} from "@/lib/documents/validate";
import { Paper } from "./paper";

const EXTRACTION_STEPS = [
  "Finding the supplier",
  "Reading number and dates",
  "Detecting invoice lines",
  "Reading VAT and totals",
];
const STEP_DURATION_MS = 420;

type Phase = "ready" | "extracting" | "review" | "approved" | "rejected";

const PHASE_STATUS: Record<Phase, { tone: Tone; text: string }> = {
  ready: { tone: "neutral", text: "not processed yet" },
  extracting: { tone: "info", text: "extracting" },
  review: { tone: "warn", text: "in manual review" },
  approved: { tone: "good", text: "approved" },
  rejected: { tone: "bad", text: "rejected" },
};

function FieldRow({
  fieldKey,
  document,
  hasProblem,
  isLocked,
  onChange,
  onConfirm,
  onFocusChange,
}: {
  fieldKey: FieldKey;
  document: ExtractedDocument;
  hasProblem: boolean;
  isLocked: boolean;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onFocusChange: (key: FieldKey | null) => void;
}) {
  const field = document.fields[fieldKey];
  const isUncertain =
    field.value !== "" &&
    !field.isConfirmed &&
    field.confidence < CONFIDENCE_THRESHOLD;
  const inputId = `field-${fieldKey}`;

  return (
    <div
      className="grid grid-cols-[1fr_7.5rem] items-center gap-x-3 gap-y-1 sm:grid-cols-[8.5rem_1fr_7.5rem]"
      onMouseEnter={() => onFocusChange(fieldKey)}
      onMouseLeave={() => onFocusChange(null)}
    >
      <label
        htmlFor={inputId}
        className="text-sm text-ink-soft max-sm:col-span-2"
      >
        {FIELD_LABELS[fieldKey]}
      </label>
      <input
        id={inputId}
        value={field.value}
        disabled={isLocked}
        aria-invalid={hasProblem || undefined}
        placeholder={field.confidence === 0 ? "Not found" : undefined}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => onFocusChange(fieldKey)}
        onBlur={() => onFocusChange(null)}
        className={cn(
          "control min-w-0 tabular-nums",
          hasProblem && "border-warn",
        )}
      />
      <div className="text-sm">
        {field.isConfirmed ? (
          <Status tone="good">by you</Status>
        ) : isUncertain && !isLocked ? (
          <Button
            variant="secondary"
            size="small"
            onClick={onConfirm}
            aria-label={`Confirm ${FIELD_LABELS[fieldKey]}, confidence ${Math.round(field.confidence * 100)}%`}
          >
            {Math.round(field.confidence * 100)}%, confirm
          </Button>
        ) : field.confidence > 0 ? (
          <span className="flex items-center gap-2 text-ink-soft tabular-nums">
            <span
              aria-hidden
              className="h-1.5 w-12 overflow-hidden rounded-full bg-line"
            >
              <span
                className={cn(
                  "block h-full",
                  isUncertain ? "bg-warn" : "bg-accent",
                )}
                style={{ width: `${field.confidence * 100}%` }}
              />
            </span>
            {Math.round(field.confidence * 100)}%
          </span>
        ) : null}
      </div>
    </div>
  );
}

function LineEditor({
  lines,
  isLocked,
  onChange,
}: {
  lines: ExtractedLine[];
  isLocked: boolean;
  onChange: (index: number, changes: Partial<ExtractedLine>) => void;
}) {
  const columns = [
    { key: "quantity", label: "Quantity" },
    { key: "unitPrice", label: "Price" },
    { key: "amount", label: "Amount" },
  ] as const;
  return (
    <fieldset disabled={isLocked}>
      <legend className="mb-2 heading">Lines</legend>
      <div
        aria-hidden
        className="mb-1 grid grid-cols-[4.5rem_1fr_1fr] gap-2 pr-3 text-right text-sm text-ink-soft"
      >
        {columns.map(({ key, label }) => (
          <span key={key}>{label}</span>
        ))}
      </div>
      <ul className="grid gap-3">
        {lines.map((line, index) => (
          <li key={line.description}>
            <p className="mb-1 text-sm">{line.description}</p>
            <div className="grid grid-cols-[4.5rem_1fr_1fr] gap-2">
              {columns.map(({ key, label }) => (
                <input
                  key={key}
                  aria-label={`${label}, ${line.description}`}
                  value={line[key]}
                  onChange={(event) =>
                    onChange(index, { [key]: event.target.value })
                  }
                  className="control min-w-0 text-right tabular-nums"
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function CheckList({ checks }: { checks: ValidationCheck[] }) {
  return (
    <ul className="grid gap-2.5">
      {checks.map((check) => (
        <li key={check.id} className="flex gap-3 text-[0.9375rem] leading-snug">
          {check.passed ? (
            <Check
              size={18}
              aria-label="Passed"
              className="shrink-0 text-good"
            />
          ) : (
            <TriangleAlert
              size={18}
              aria-label="Failed"
              className="shrink-0 text-warn"
            />
          )}
          <span>
            {check.label}
            <span className="block text-sm text-ink-soft">{check.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DocumentDemo() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [document, setDocument] = useState<ExtractedDocument>(
    SCENARIOS[0].extracted,
  );
  const [register, setRegister] =
    useState<readonly RegisteredDocument[]>(INITIAL_REGISTER);
  const [activeField, setActiveField] = useState<FieldKey | null>(null);

  const scenario =
    SCENARIOS.find(({ id }) => id === scenarioId) ?? SCENARIOS[0];
  const isLocked = phase === "approved" || phase === "rejected";
  const isExtracted = phase === "review" || isLocked;
  // After approval the document itself is in the register, so it is left out here.
  const checks = validateDocument(
    document,
    phase === "approved" ? register.slice(0, -1) : register,
  );
  const failedChecks = checks.filter(({ passed }) => !passed);
  const problemFields = new Set(failedChecks.flatMap(({ fields }) => fields));

  useEffect(() => {
    if (phase !== "extracting") return;
    const timer = setTimeout(() => {
      if (step + 1 < EXTRACTION_STEPS.length) setStep(step + 1);
      else setPhase("review");
    }, STEP_DURATION_MS);
    return () => clearTimeout(timer);
  }, [phase, step]);

  function openScenario(id: string) {
    const next =
      SCENARIOS.find((candidate) => candidate.id === id) ?? SCENARIOS[0];
    setScenarioId(next.id);
    setDocument(next.extracted);
    setPhase("ready");
    setStep(0);
    setActiveField(null);
  }

  function reset() {
    setRegister(INITIAL_REGISTER);
    openScenario(SCENARIOS[0].id);
  }

  function updateField(key: FieldKey, value: string) {
    setDocument({
      ...document,
      fields: {
        ...document.fields,
        [key]: { ...document.fields[key], value, isConfirmed: true },
      },
    });
  }

  function approve() {
    const { supplier, documentNumber, total } = document.fields;
    setRegister([
      ...register,
      {
        supplier: supplier.value,
        documentNumber: documentNumber.value,
        total: total.value,
      },
    ]);
    setPhase("approved");
  }

  const { tone, text } = PHASE_STATUS[phase];

  return (
    <DemoFrame
      title="Document review"
      notice="Extraction is simulated with preset values. No AI model runs here. The checks are real code."
      actions={
        <Button variant="secondary" size="small" onClick={reset}>
          <RotateCcw size={15} aria-hidden /> Reset demo
        </Button>
      }
    >
      <fieldset className="border-b border-line p-4 md:px-6">
        <legend className="sr-only">Sample document</legend>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {SCENARIOS.map(({ id, name }) => (
            <label
              key={id}
              className={cn(
                "flex min-h-11 cursor-pointer items-center rounded-control border px-3 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent",
                id === scenarioId
                  ? "border-accent font-medium"
                  : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
              )}
            >
              <input
                type="radio"
                name="scenario"
                className="sr-only"
                checked={id === scenarioId}
                onChange={() => openScenario(id)}
              />
              {name}
            </label>
          ))}
        </div>
        <p className="mt-3 text-[0.9375rem] text-ink-soft">
          {scenario.summary}
        </p>
      </fieldset>

      <div className="grid lg:grid-cols-2">
        <div className="border-line bg-bg p-4 max-lg:border-b md:p-8 lg:border-r">
          <div className="lg:sticky lg:top-24">
            <Paper
              document={scenario.printed}
              activeField={activeField}
              isScanning={phase === "extracting"}
            />
          </div>
        </div>

        <div className="p-4 md:p-6">
          <div className="mb-5 flex min-h-9 items-center justify-between gap-4">
            <h3 className="text-lg heading">Extracted data</h3>
            <span role="status">
              <Status tone={tone}>{text}</Status>
            </span>
          </div>

          {phase === "ready" ? (
            <div className="grid min-h-80 place-content-center justify-items-center gap-4 text-center">
              <p className="max-w-[36ch] text-ink-soft">
                Start the simulated extraction to turn this document into fields
                that can be checked.
              </p>
              <Button onClick={() => setPhase("extracting")}>
                Extract data
              </Button>
            </div>
          ) : null}

          {phase === "extracting" ? (
            <ol className="grid min-h-80 content-center gap-3">
              {EXTRACTION_STEPS.map((name, index) => (
                <li
                  key={name}
                  className={cn(
                    "flex items-center gap-3",
                    index > step && "text-ink-soft opacity-60",
                  )}
                >
                  {index < step ? (
                    <Check size={18} aria-hidden className="text-good" />
                  ) : index === step ? (
                    <LoaderCircle
                      size={18}
                      aria-hidden
                      className="animate-spin text-accent"
                    />
                  ) : (
                    <span aria-hidden className="size-[18px]" />
                  )}
                  {name}
                </li>
              ))}
            </ol>
          ) : null}

          {isExtracted ? (
            <div className="grid gap-7">
              <div className="grid gap-2.5">
                {requiredFields(document).map((key) => (
                  <FieldRow
                    key={key}
                    fieldKey={key}
                    document={document}
                    hasProblem={problemFields.has(key)}
                    isLocked={isLocked}
                    onChange={(value) => updateField(key, value)}
                    onConfirm={() =>
                      updateField(key, document.fields[key].value)
                    }
                    onFocusChange={setActiveField}
                  />
                ))}
              </div>
              <LineEditor
                lines={document.lines}
                isLocked={isLocked}
                onChange={(index, changes) =>
                  setDocument({
                    ...document,
                    lines: document.lines.map((line, position) =>
                      position === index ? { ...line, ...changes } : line,
                    ),
                  })
                }
              />
              <div>
                <h4 className="mb-3 heading">Checks</h4>
                <CheckList checks={checks} />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {isExtracted ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-raised px-4 py-4 md:px-6">
          <p aria-live="polite" className="max-w-[60ch] text-[0.9375rem]">
            {phase === "approved"
              ? `Registered as number ${register.length} in the document register. Processing it again would now be flagged as a duplicate.`
              : phase === "rejected"
                ? "Rejected. Nothing was registered."
                : failedChecks.length > 0
                  ? `${failedChecks.length} ${failedChecks.length === 1 ? "check needs" : "checks need"} attention before this can be approved.`
                  : "All checks pass. The decision is still yours."}
          </p>
          <div className="flex gap-2">
            {isLocked ? (
              <Button
                variant="secondary"
                onClick={() => openScenario(scenarioId)}
              >
                Process it again
              </Button>
            ) : (
              <>
                <Button variant="danger" onClick={() => setPhase("rejected")}>
                  Reject
                </Button>
                <Button disabled={failedChecks.length > 0} onClick={approve}>
                  Approve
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </DemoFrame>
  );
}

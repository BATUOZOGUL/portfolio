"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

type Method = "standard" | "lupi";
type Phase = "training" | "inference";
type Example = "truck" | "game";

const EXAMPLES: Record<
  Example,
  { regular: string; privileged: string; label: string; prediction: string }
> = {
  truck: {
    regular: "Sensor values the model may use in service",
    privileged: "Extra, more informative sensor values",
    label: "Did the air pressure system fail?",
    prediction: "Failure or no failure",
  },
  game: {
    regular: "State of the match at an early moment",
    privileged: "State of the same match later on",
    label: "Which team won?",
    prediction: "Win or loss",
  },
};

const EXPLANATIONS: Record<Method, Record<Phase, string>> = {
  standard: {
    training:
      "The model learns from the regular features and the known answers. Anything that will be missing later has to be thrown away.",
    inference:
      "The model receives the same features it was trained on and makes a prediction.",
  },
  lupi: {
    training:
      "The model still learns from the regular features. The privileged features act like a teacher: they influence how it learns, without becoming an input it depends on.",
    inference:
      "The teacher is gone. The model predicts from the regular features alone, exactly like the standard one. Any advantage has to be in what it learned.",
  },
};

function Source({
  title,
  detail,
  state,
}: {
  title: string;
  detail: string;
  state: "used" | "unused";
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center rounded-control border px-5 py-4 transition-[border-color,opacity] duration-300",
        state === "used"
          ? "border-accent bg-surface"
          : "border-dashed border-line-strong opacity-60",
      )}
    >
      <p className="heading">{title}</p>
      <p className="mt-1 text-sm text-ink-soft">
        {state === "used" ? detail : "Not available to the model"}
      </p>
    </div>
  );
}

export function LupiDiagram() {
  const [method, setMethod] = useState<Method>("lupi");
  const [phase, setPhase] = useState<Phase>("training");
  const [exampleId, setExampleId] = useState<Example>("truck");

  const example = EXAMPLES[exampleId];
  const isTraining = phase === "training";
  const usesPrivileged = method === "lupi" && isTraining;
  const lanes = [true, usesPrivileged, isTraining];

  return (
    <DemoFrame
      title="Standard learning and LUPI side by side"
      notice="Educational diagram. It explains the idea and shows no experimental results."
    >
      <div className="flex flex-wrap gap-3 border-b border-line p-4 md:px-6">
        <Segmented
          label="Method"
          value={method}
          onChange={setMethod}
          options={[
            { value: "standard", label: "Standard learning" },
            { value: "lupi", label: "LUPI" },
          ]}
        />
        <Segmented
          label="Phase"
          value={phase}
          onChange={setPhase}
          options={[
            { value: "training", label: "Training" },
            { value: "inference", label: "In use" },
          ]}
        />
        <Segmented
          label="Example"
          value={exampleId}
          onChange={setExampleId}
          options={[
            { value: "truck", label: "Truck faults" },
            { value: "game", label: "Game outcome" },
          ]}
        />
      </div>

      <div className="grid items-center gap-4 p-4 md:grid-cols-[1.2fr_5rem_1fr] md:gap-0 md:p-8">
        <div className="grid gap-3 md:auto-rows-[6rem]">
          <Source
            title="Regular features"
            detail={example.regular}
            state="used"
          />
          <Source
            title="Privileged features"
            detail={example.privileged}
            state={usesPrivileged ? "used" : "unused"}
          />
          <Source
            title="Known answer"
            detail={example.label}
            state={isTraining ? "used" : "unused"}
          />
        </div>

        <svg
          aria-hidden
          viewBox="0 0 80 312"
          preserveAspectRatio="none"
          className="hidden h-full w-full md:block"
        >
          {lanes.map((isActive, index) => {
            const y = 48 + index * 108;
            return (
              <m.path
                key={index}
                d={`M0 ${y} C 45 ${y}, 35 156, 80 156`}
                fill="none"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                className="stroke-accent"
                initial={false}
                animate={{
                  pathLength: isActive ? 1 : 0,
                  opacity: isActive ? 1 : 0,
                }}
                transition={{ duration: 0.45 }}
              />
            );
          })}
        </svg>

        <div className="rounded-panel border border-line-strong bg-raised p-6">
          <p className="text-2xl display">
            {isTraining ? "Model learns" : "Model predicts"}
          </p>
          <p className="mt-2 text-ink-soft">
            {isTraining
              ? "Adjusts itself until it fits the known answers"
              : example.prediction}
          </p>
        </div>
      </div>

      <div
        aria-live="polite"
        className="min-h-28 border-t border-line bg-raised px-4 py-5 md:px-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={`${method}-${phase}`}
            className="max-w-[70ch]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {EXPLANATIONS[method][phase]}
          </m.p>
        </AnimatePresence>
      </div>
    </DemoFrame>
  );
}

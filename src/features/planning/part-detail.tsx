"use client";

import { Minus, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useMemo } from "react";
import { WhenNear } from "@/components/ui/when-near";
import { cn } from "@/lib/cn";
import { formatEuro } from "@/lib/money";
import type { ForecastMethod } from "@/lib/planning/forecast";
import {
  assessOrder,
  findEarlyShortage,
  type OrderPlan,
  type PlanSettings,
} from "@/lib/planning/order";
import type { PlannedPart } from "@/lib/planning/parts";
import { METHODS } from "./methods";
import type { Prediction } from "./predictions";
import { weekLabel, WeekOutlook } from "./week-outlook";

/** Keeps room for a chart that is still loading. */
function Reserved() {
  return (
    <div role="status" className="h-[22rem]">
      <span className="sr-only">Loading the chart</span>
    </div>
  );
}

// The chart library is large and not needed for the first screen.
const ForecastChart = dynamic(
  () => import("./planner-charts").then((m) => m.ForecastChart),
  { ssr: false, loading: Reserved },
);
const Replay = dynamic(() => import("./replay").then((m) => m.Replay), {
  ssr: false,
  loading: Reserved,
});

const oneDecimal = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function outOf100(share: number) {
  return `${Math.round(share * 100)} of 100`;
}

function MethodPicker({
  prediction,
  onChoose,
}: {
  prediction: Prediction;
  onChoose: (method: ForecastMethod) => void;
}) {
  const name = useId();
  const { results, best, used } = prediction;
  const largest = Math.max(...results.map(({ error }) => error));

  return (
    <fieldset>
      <legend className="heading">Forecast method</legend>
      <p className="text-sm text-ink-soft">
        Tested on the past year. The figure is the typical miss over four weeks,
        in pieces. Shorter is better.
      </p>
      <div className="mt-4 grid gap-1.5">
        {results.map(({ method, error }) => (
          <label
            key={method}
            className={cn(
              "grid cursor-pointer grid-cols-[1fr_auto] gap-x-4 rounded-control border px-3 py-2.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent",
              method === used.method
                ? "border-accent"
                : "border-line hover:border-line-strong",
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={method === used.method}
              onChange={() => onChoose(method)}
            />
            <span>
              {METHODS[method].name}
              {method === best.method ? (
                <span className="text-sm text-accent"> (smallest miss)</span>
              ) : null}
            </span>
            <span className="tabular-nums">{oneDecimal.format(error)}</span>
            <span className="text-sm text-ink-soft">
              {METHODS[method].explanation}
            </span>
            <span
              aria-hidden
              className="col-span-2 mt-2 h-1 rounded-full bg-line-strong"
              style={{ width: `${(error / Math.max(largest, 0.01)) * 100}%` }}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface PartDetailProps {
  part: PlannedPart;
  /** Stays the same object while orders are approved, so the replay is reused. */
  replayPart: PlannedPart;
  prediction: Prediction;
  plan: OrderPlan;
  /** Quantity on the proposal, which a person may have changed. */
  quantity: number;
  settings: PlanSettings;
  replaySettings: PlanSettings;
  onQuantityChange: (quantity: number) => void;
  onMethodChange: (method: ForecastMethod) => void;
}

export function PartDetail({
  part,
  replayPart,
  prediction,
  plan,
  quantity,
  settings,
  replaySettings,
  onQuantityChange,
  onMethodChange,
}: PartDetailProps) {
  const { futures } = prediction.forecast;
  const { withOrder, without, early } = useMemo(() => {
    const assess = (pieces: number) =>
      assessOrder(part, futures, plan, settings, pieces);
    return {
      withOrder: assess(quantity),
      without: assess(0),
      early: findEarlyShortage(part, futures, plan, settings),
    };
  }, [futures, part, plan, quantity, settings]);
  const onTheWay = part.incoming
    .map(
      ({ quantity: pieces, week }) =>
        `${pieces}, week of ${weekLabel(week + settings.delayWeeks)}`,
    )
    .join("; ");
  const facts = [
    { term: "On the shelf", detail: String(part.stock) },
    { term: "On the way", detail: onTheWay || "Nothing" },
    {
      term: `Expected use in ${plan.weeks} weeks`,
      detail: oneDecimal.format(plan.expected),
    },
    { term: "Needed, before whole packs", detail: String(plan.needed) },
    { term: "Pack size", detail: String(part.packSize) },
    {
      term: "Pieces short on average",
      detail: oneDecimal.format(withOrder.averageShort),
    },
  ];
  const stepClass =
    "grid size-10 place-items-center rounded-control border border-line-strong transition-colors hover:border-ink-soft disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="grid min-w-0 gap-10 p-4 md:p-6">
      <section>
        <h2 className="text-2xl heading">{part.name}</h2>
        <p className="text-sm text-ink-soft">
          {part.supplier}, delivery in {part.leadTimeWeeks}{" "}
          {part.leadTimeWeeks === 1 ? "week" : "weeks"},{" "}
          {formatEuro(part.unitCost)} each
        </p>

        <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          <div>
            <p className="text-sm text-ink-soft" id="order-quantity">
              Pieces to order
            </p>
            <div
              role="group"
              aria-labelledby="order-quantity"
              className="mt-1.5 flex items-center gap-3"
            >
              <button
                type="button"
                aria-label="One pack less"
                className={stepClass}
                disabled={quantity === 0}
                onClick={() => onQuantityChange(quantity - part.packSize)}
              >
                <Minus size={17} aria-hidden />
              </button>
              <output className="min-w-14 text-center text-3xl display tabular-nums">
                {quantity}
              </output>
              <button
                type="button"
                aria-label="One pack more"
                className={stepClass}
                onClick={() => onQuantityChange(quantity + part.packSize)}
              >
                <Plus size={17} aria-hidden />
              </button>
              {quantity === plan.quantity ? (
                <span className="text-sm text-ink-soft">as suggested</span>
              ) : (
                <button
                  type="button"
                  className="text-sm text-link"
                  onClick={() => onQuantityChange(plan.quantity)}
                >
                  Use suggestion: {plan.quantity}
                </button>
              )}
            </div>
            <p className="mt-4" aria-live="polite">
              {quantity > 0
                ? `Arrives in the week of ${weekLabel(plan.arrivalWeek)}. From then on, enough in ${outOf100(withOrder.enoughAfter)} simulated futures. Without this order, in ${outOf100(without.enoughAfter)}.`
                : `An order would arrive in the week of ${weekLabel(plan.arrivalWeek)}. From then on, there is enough in ${outOf100(without.enoughAfter)} simulated futures without it.`}
            </p>
            {early ? (
              <p className="mt-4 border-l-2 border-bad pl-4">
                <strong className="font-medium">
                  An earlier delivery is needed.
                </strong>{" "}
                Before the week of {weekLabel(plan.arrivalWeek)}, a piece is
                missing in {outOf100(early.chance)} futures, from the week of{" "}
                {weekLabel(early.week)}. A larger order does not change that.
              </p>
            ) : null}
            <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
              {facts.map(({ term, detail }) => (
                <div key={term} className="contents">
                  <dt className="text-ink-soft">{term}</dt>
                  <dd className="text-right tabular-nums">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="mb-1 heading">
              The next {plan.weeks} weeks, simulated 2,000 times
            </h3>
            <WeekOutlook
              part={part}
              plan={plan}
              delayWeeks={settings.delayWeeks}
              quantity={quantity}
              without={without}
              withOrder={withOrder}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-x-10 gap-y-8 border-t border-line pt-8 xl:grid-cols-2">
        <WhenNear distance={200} fallback={<Reserved />}>
          <ForecastChart part={part} forecast={prediction.forecast} />
        </WhenNear>
        <MethodPicker prediction={prediction} onChoose={onMethodChange} />
      </section>

      <div className="border-t border-line pt-8">
        <WhenNear distance={200} fallback={<Reserved />}>
          <Replay part={replayPart} settings={replaySettings} />
        </WhenNear>
      </div>
    </div>
  );
}

"use client";

import { useId, useState } from "react";
import {
  assessOrder,
  type PlanSettings,
  planOrder,
} from "@/lib/planning/order";
import { createPlannedParts } from "@/lib/planning/parts";
import { predict } from "./predictions";
import { WeekOutlook } from "./week-outlook";

/** One part and one slider of the planner, to understand it at a glance. */
export function PlannerTeaser() {
  const sliderId = useId();
  const [certainty, setCertainty] = useState(90);
  const [{ part, prediction }] = useState(() => {
    const [battery] = createPlannedParts(["battery"]);
    return { part: battery, prediction: predict(battery) };
  });
  const settings: PlanSettings = {
    serviceLevel: certainty / 100,
    delayWeeks: 0,
    orderEveryWeeks: 2,
  };
  const { futures } = prediction.forecast;
  const plan = planOrder(part, prediction.forecast, settings);
  const coming = part.incoming.reduce(
    (total, { quantity }) => total + quantity,
    0,
  );

  return (
    <>
      <p className="heading">
        {part.stock} batteries in stock, {coming} on their way
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <label htmlFor={sliderId} className="text-ink-soft">
          How sure do you want to be that the order lasts?
        </label>
        <output htmlFor={sliderId} className="font-medium tabular-nums">
          {certainty}%
        </output>
      </div>
      <input
        id={sliderId}
        type="range"
        min={50}
        max={99}
        value={certainty}
        aria-valuetext={`${certainty}%`}
        onChange={(event) => setCertainty(Number(event.target.value))}
        className="mt-2 w-full accent-accent"
      />
      <p aria-live="polite" className="mt-3 mb-6 text-2xl heading">
        Order {plan.quantity} {plan.quantity === 1 ? "piece" : "pieces"}
      </p>
      <WeekOutlook
        part={part}
        plan={plan}
        delayWeeks={0}
        quantity={plan.quantity}
        without={assessOrder(part, futures, plan, settings, 0)}
        withOrder={assessOrder(part, futures, plan, settings, plan.quantity)}
      />
    </>
  );
}

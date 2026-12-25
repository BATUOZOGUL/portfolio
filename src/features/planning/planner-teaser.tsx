"use client";

import { useId, useState } from "react";
import { planOrder } from "@/lib/planning/order";
import { createPlannedParts } from "@/lib/planning/parts";
import { DemandDistribution } from "./demand-distribution";
import { predict } from "./predictions";

/** One part and one slider of the planner, to understand it at a glance. */
export function PlannerTeaser() {
  const sliderId = useId();
  const [certainty, setCertainty] = useState(90);
  const [{ part, prediction }] = useState(() => {
    const [battery] = createPlannedParts(["battery"]);
    return { part: battery, prediction: predict(battery) };
  });
  const plan = planOrder(part, prediction.forecast, {
    serviceLevel: certainty / 100,
    delayWeeks: 0,
    orderEveryWeeks: 2,
  });

  return (
    <>
      <p className="heading">
        {part.stock} batteries in stock, {part.onOrder} on their way
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <label htmlFor={sliderId} className="text-ink-soft">
          How sure do you want to be that they last?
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
      <DemandDistribution
        totals={plan.totals}
        available={plan.available}
        quantity={plan.quantity}
      />
    </>
  );
}

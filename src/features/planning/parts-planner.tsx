"use client";

import { RotateCcw, Undo2 } from "lucide-react";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Segmented } from "@/components/ui/segmented";
import { Status } from "@/components/ui/status";
import { cn } from "@/lib/cn";
import { type Cents, formatEuro, sumCents } from "@/lib/money";
import type { ForecastMethod } from "@/lib/planning/forecast";
import {
  findEarlyShortage,
  type PlanSettings,
  planOrder,
} from "@/lib/planning/order";
import { createPlannedParts } from "@/lib/planning/parts";
import { PartDetail } from "./part-detail";
import { predict } from "./predictions";

const START_SETTINGS: PlanSettings = {
  serviceLevel: 0.95,
  delayWeeks: 0,
  orderEveryWeeks: 2,
};
const START_PART = "front-tyre";

interface ApprovedOrder {
  id: number;
  supplier: string;
  quantities: Record<string, number>;
  total: Cents;
}

function Slider({
  label,
  display,
  hint,
  ...input
}: {
  label: string;
  display: string;
  hint: string;
  min: number;
  max: number;
  value: number;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm text-ink-soft">
          {label}
        </label>
        <output htmlFor={id} className="font-medium tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        aria-valuetext={display}
        aria-describedby={`${id}-hint`}
        className="mt-1.5 w-full accent-accent"
        {...input}
      />
      <p id={`${id}-hint`} className="text-sm text-ink-soft">
        {hint}
      </p>
    </div>
  );
}

export function PartsPlanner() {
  const [baseParts] = useState(createPlannedParts);
  const [settings, setSettings] = useState(START_SETTINGS);
  const [selectedId, setSelectedId] = useState(START_PART);
  const [methods, setMethods] = useState<Record<string, ForecastMethod>>({});
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<ApprovedOrder[]>([]);
  const detailRef = useRef<HTMLDivElement>(null);
  // The replay is the heaviest calculation, so it may lag behind the sliders.
  const deferredSettings = useDeferredValue(settings);

  const rows = useMemo(
    () =>
      baseParts.map((base) => {
        const approved = orders.flatMap(({ quantities }) =>
          quantities[base.id]
            ? [{ quantity: quantities[base.id], week: base.leadTimeWeeks }]
            : [],
        );
        const part = { ...base, incoming: [...base.incoming, ...approved] };
        const prediction = predict(part, methods[part.id]);
        const plan = planOrder(part, prediction.forecast, settings);
        return {
          part,
          prediction,
          plan,
          isLate:
            findEarlyShortage(
              part,
              prediction.forecast.futures,
              plan,
              settings,
            ) !== null,
          quantity: changes[part.id] ?? plan.quantity,
        };
      }),
    [baseParts, changes, methods, orders, settings],
  );
  const selected = rows.find(({ part }) => part.id === selectedId) ?? rows[0];
  const selectedBase =
    baseParts.find(({ id }) => id === selected.part.id) ?? baseParts[0];

  const suppliers = [...new Set(baseParts.map(({ supplier }) => supplier))];
  const proposals = suppliers.map((supplier) => {
    const lines = rows.filter(
      ({ part, quantity }) => part.supplier === supplier && quantity > 0,
    );
    return {
      supplier,
      lines,
      total: sumCents(
        lines.map(({ part, quantity }) => quantity * part.unitCost),
      ),
    };
  });

  function approve({ supplier, lines, total }: (typeof proposals)[number]) {
    const quantities = Object.fromEntries(
      lines.map(({ part, quantity }) => [part.id, quantity]),
    );
    setOrders([
      ...orders,
      { id: orders.length + 1, supplier, quantities, total },
    ]);
    setChanges(
      Object.fromEntries(
        Object.entries(changes).filter(([id]) => !(id in quantities)),
      ),
    );
  }

  function select(id: string) {
    setSelectedId(id);
    // On small screens the details are below the list, often out of view.
    if (window.matchMedia("(width < 64rem)").matches) {
      detailRef.current?.scrollIntoView();
    }
  }

  function reset() {
    setSettings(START_SETTINGS);
    setSelectedId(START_PART);
    setMethods({});
    setChanges({});
    setOrders([]);
  }

  return (
    <DemoFrame
      title="Parts planner"
      notice="Fictional parts with generated demand. The forecasts and simulations are calculated in your browser."
      actions={
        <Button variant="secondary" size="small" onClick={reset}>
          <RotateCcw size={15} aria-hidden /> Reset demo
        </Button>
      }
    >
      <div className="grid gap-x-10 gap-y-6 border-b border-line p-4 md:grid-cols-3 md:p-6">
        <Slider
          label="Wanted certainty"
          display={`${Math.round(settings.serviceLevel * 100)}%`}
          hint="Chance that the order lasts until the next one"
          min={80}
          max={99}
          value={Math.round(settings.serviceLevel * 100)}
          onChange={({ target }) =>
            setSettings({
              ...settings,
              serviceLevel: Number(target.value) / 100,
            })
          }
        />
        <Slider
          label="Suppliers deliver late"
          display={
            settings.delayWeeks === 0
              ? "On time"
              : `${settings.delayWeeks} ${settings.delayWeeks === 1 ? "week" : "weeks"}`
          }
          hint="Added to every delivery time"
          min={0}
          max={4}
          value={settings.delayWeeks}
          onChange={({ target }) =>
            setSettings({ ...settings, delayWeeks: Number(target.value) })
          }
        />
        <div>
          <p aria-hidden className="mb-1.5 text-sm text-ink-soft">
            Order moment
          </p>
          <Segmented
            label="Order moment"
            value={String(settings.orderEveryWeeks)}
            onChange={(weeks) =>
              setSettings({ ...settings, orderEveryWeeks: Number(weeks) })
            }
            options={[
              { value: "1", label: "Weekly" },
              { value: "2", label: "Every 2 weeks" },
              { value: "4", label: "Every 4" },
            ]}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-[19rem_1fr]">
        <ul
          aria-label="Parts"
          className="border-line max-lg:grid max-lg:border-b sm:max-lg:grid-cols-2 lg:border-r"
        >
          {rows.map(({ part, plan, isLate, quantity }) => (
            <li key={part.id} className="border-b border-line">
              <button
                type="button"
                aria-pressed={part.id === selected.part.id}
                onClick={() => select(part.id)}
                className={cn(
                  "grid w-full grid-cols-[1fr_auto] gap-x-3 px-4 py-3 text-left transition-colors md:px-6",
                  part.id === selected.part.id
                    ? "bg-surface-hover"
                    : "hover:bg-surface-hover",
                )}
              >
                <span
                  className={cn(part.id === selected.part.id && "font-medium")}
                >
                  {part.name}
                </span>
                <span className="text-right tabular-nums">
                  {quantity > 0 ? `+${quantity}` : ""}
                </span>
                <span className="text-sm text-ink-soft">
                  {part.stock} in stock
                  {part.incoming.length > 0
                    ? `, ${part.incoming.reduce((total, delivery) => total + delivery.quantity, 0)} coming`
                    : ""}
                </span>
                {isLate ? (
                  <Status tone="bad">needed earlier</Status>
                ) : (
                  <Status tone={plan.quantity > 0 ? "warn" : "good"}>
                    {plan.quantity > 0 ? "order" : "enough"}
                  </Status>
                )}
              </button>
            </li>
          ))}
        </ul>
        <div ref={detailRef} className="min-w-0 scroll-mt-16">
          <PartDetail
            part={selected.part}
            replayPart={selectedBase}
            prediction={selected.prediction}
            plan={selected.plan}
            quantity={selected.quantity}
            settings={settings}
            replaySettings={deferredSettings}
            onQuantityChange={(quantity) =>
              setChanges({ ...changes, [selected.part.id]: quantity })
            }
            onMethodChange={(method) =>
              setMethods({ ...methods, [selected.part.id]: method })
            }
          />
        </div>
      </div>

      <section className="border-t border-line bg-raised p-4 md:p-6">
        <h2 className="text-xl heading">Order proposal</h2>
        <p className="text-sm text-ink-soft">
          The planner suggests, a person decides. Approved pieces count as on
          order. Nothing is sent.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {proposals.map((proposal) => (
            <article
              key={proposal.supplier}
              className="flex flex-col panel p-4"
            >
              <h3 className="heading">{proposal.supplier}</h3>
              {proposal.lines.length > 0 ? (
                <ul className="mt-3 grid gap-1.5 text-sm">
                  {proposal.lines.map(({ part, quantity }) => (
                    <li key={part.id} className="flex justify-between gap-4">
                      <span>
                        {quantity} × {part.name}
                      </span>
                      <span className="tabular-nums">
                        {formatEuro(quantity * part.unitCost)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-soft">Nothing to order.</p>
              )}
              <div className="mt-auto flex items-center justify-between gap-4 pt-5">
                <p className="font-medium tabular-nums">
                  {formatEuro(proposal.total)}
                </p>
                <Button
                  size="small"
                  aria-label={`Approve order for ${proposal.supplier}`}
                  disabled={proposal.lines.length === 0}
                  onClick={() => approve(proposal)}
                >
                  Approve
                </Button>
              </div>
            </article>
          ))}
        </div>
        <div aria-live="polite">
          {orders.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                {orders
                  .map(
                    ({ supplier, total }) =>
                      `${supplier} approved for ${formatEuro(total)}`,
                  )
                  .join(". ")}
                .
              </p>
              <Button
                variant="quiet"
                size="small"
                onClick={() => setOrders(orders.slice(0, -1))}
              >
                <Undo2 size={15} aria-hidden /> Undo last approval
              </Button>
            </div>
          ) : null}
        </div>
      </section>
    </DemoFrame>
  );
}

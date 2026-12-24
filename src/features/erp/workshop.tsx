"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/ui/status";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { stockLevel } from "@/lib/erp/selectors";
import type { Part, WorkOrder } from "@/lib/erp/types";
import { workOrderTone } from "./tones";
import type { Erp } from "./use-erp";

function PartRow({ part, erp }: { part: Part; erp: Erp }) {
  const [quantity, setQuantity] = useState("5");
  const [isOpen, setIsOpen] = useState(false);
  const level = stockLevel(erp.state, part.id);
  const isLow = level < part.minimum;
  const movements = erp.state.movements.filter(
    ({ partId }) => partId === part.id,
  );

  function receive(event: FormEvent) {
    event.preventDefault();
    erp.run({
      type: "receive-parts",
      partId: part.id,
      quantity: Number(quantity),
    });
  }

  return (
    <li className="border-b border-line">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[1fr_8.5rem_auto]">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="text-left hover:text-accent"
        >
          <span className="font-medium">{part.name}</span>
          <span className="block text-sm text-ink-soft">
            <span className="font-mono text-[0.8125rem]">{part.sku}</span>,
            shelf {part.bin}
          </span>
        </button>
        <div className="text-right sm:text-left">
          <Status tone={isLow ? "bad" : "good"}>
            <span className="tabular-nums">
              {level} {isLow ? `of at least ${part.minimum}` : "in stock"}
            </span>
          </Status>
        </div>
        <form onSubmit={receive} className="flex gap-2 max-sm:col-span-2">
          <input
            type="number"
            min={1}
            max={500}
            required
            aria-label={`Quantity of ${part.name} received`}
            className="control w-[4.5rem] tabular-nums"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
          <Button
            type="submit"
            variant="secondary"
            size="small"
            className="min-h-10"
            disabled={erp.isSaving}
          >
            Receive
          </Button>
        </form>
      </div>
      {isOpen ? (
        <ol className="mb-4 border-l border-line-strong pl-4 text-sm">
          {movements.map((movement) => (
            <li
              key={movement.id}
              className="grid grid-cols-[3rem_1fr_auto] gap-3 py-1"
            >
              <span
                className={cn(
                  "tabular-nums",
                  movement.change > 0 ? "text-good" : "text-ink",
                )}
              >
                {movement.change > 0 ? "+" : "−"}
                {Math.abs(movement.change)}
              </span>
              <span>
                {movement.reason}{" "}
                <span className="font-mono text-[0.8125rem] text-ink-soft">
                  {movement.reference}
                </span>
              </span>
              <span className="text-ink-soft">
                {formatDate(movement.bookedOn)}
              </span>
            </li>
          ))}
          <li className="grid grid-cols-[3rem_1fr] gap-3 border-t border-line pt-1 font-medium">
            <span className="tabular-nums">{level}</span> on the shelf now
          </li>
        </ol>
      ) : null}
    </li>
  );
}

function WorkOrderItem({ order, erp }: { order: WorkOrder; erp: Erp }) {
  const partsText = order.parts
    .map(({ partId, quantity }) => {
      const part = erp.state.parts.find(({ id }) => id === partId);
      return `${quantity} × ${part?.name ?? "unknown part"}`;
    })
    .join(", ");

  return (
    <li className="border-t border-line py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-medium">{order.task}</p>
        <Status tone={workOrderTone[order.status]}>{order.status}</Status>
      </div>
      <p className="text-sm text-ink-soft">
        {order.number}, {order.motorcycle}, {formatDate(order.scheduledOn)}
      </p>
      <p className="mt-1 text-sm">{partsText}</p>
      {order.status === "planned" ? (
        <Button
          variant="secondary"
          size="small"
          className="mt-3"
          disabled={erp.isSaving}
          onClick={() =>
            erp.run({ type: "start-work-order", workOrderId: order.id })
          }
        >
          Start job
        </Button>
      ) : null}
      {order.status === "in progress" ? (
        <Button
          size="small"
          className="mt-3"
          disabled={erp.isSaving}
          onClick={() =>
            erp.run({ type: "complete-work-order", workOrderId: order.id })
          }
        >
          Complete and use parts
        </Button>
      ) : null}
    </li>
  );
}

export function Workshop({ erp }: { erp: Erp }) {
  const { parts, workOrders } = erp.state;
  const [onlyLow, setOnlyLow] = useState(false);
  const shownParts = parts.filter(
    (part) => !onlyLow || stockLevel(erp.state, part.id) < part.minimum,
  );

  return (
    <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
      <section>
        <h3 className="text-lg heading">Service jobs</h3>
        <p className="mt-1 mb-4 text-sm text-ink-soft">
          Completing a job takes its parts from stock.
        </p>
        <ul>
          {workOrders.map((order) => (
            <WorkOrderItem key={order.id} order={order} erp={erp} />
          ))}
        </ul>
      </section>
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="text-lg heading">Spare parts</h3>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              className="size-4 accent-accent"
              checked={onlyLow}
              onChange={(event) => setOnlyLow(event.target.checked)}
            />
            Only below minimum
          </label>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Select a part to see every movement behind its quantity.
        </p>
        {shownParts.length === 0 ? (
          <p className="py-10 text-center text-ink-soft">
            Every part is at or above its minimum.
          </p>
        ) : (
          <ul className="mt-3 border-t border-line">
            {shownParts.map((part) => (
              <PartRow key={part.id} part={part} erp={erp} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

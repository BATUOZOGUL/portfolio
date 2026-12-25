"use client";

import { Check, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SignalList } from "@/components/signal-list";
import { Button, buttonClass } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { Status } from "@/components/ui/status";
import type { ProjectSlug } from "@/content/projects";
import { cn } from "@/lib/cn";
import { INITIAL_REGISTER, SCENARIOS } from "@/lib/documents/scenarios";
import { validateDocument } from "@/lib/documents/validate";
import { createErpState } from "@/lib/erp/data";
import { queryVehicles } from "@/lib/erp/selectors";
import { VEHICLE_STATUSES, type VehicleStatus } from "@/lib/erp/types";
import { formatEuro } from "@/lib/money";
import { BANK_LINES, OPEN_ITEMS } from "@/lib/reconciliation/data";
import { suggestMatches } from "@/lib/reconciliation/match";
import { vehicleTone } from "@/features/erp/tones";

const PREVIEW_ROWS = 5;

function InventoryPreview() {
  const [vehicles] = useState(() => createErpState().vehicles);
  const [status, setStatus] = useState<VehicleStatus>("available");
  const matches = queryVehicles(vehicles, {
    search: "",
    brand: null,
    model: null,
    status,
    sortBy: "price",
    direction: "descending",
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={VEHICLE_STATUSES.map((value) => ({
            value,
            label: value[0].toUpperCase() + value.slice(1),
          }))}
        />
        <p aria-live="polite" className="text-sm text-ink-soft">
          {matches.length} motorcycles
        </p>
      </div>
      <table className="mt-5 w-full text-left text-[0.9375rem]">
        <thead className="text-sm text-ink-soft">
          <tr className="border-b border-line">
            <th className="pb-2 font-normal">Motorcycle</th>
            <th className="pb-2 font-normal max-sm:hidden">Status</th>
            <th className="pb-2 text-right font-normal">Price</th>
          </tr>
        </thead>
        <tbody>
          {matches.slice(0, PREVIEW_ROWS).map((vehicle) => (
            <tr key={vehicle.id} className="border-b border-line last:border-0">
              <td className="py-2.5">
                {vehicle.brand} {vehicle.model}{" "}
                <span className="text-ink-soft">{vehicle.modelYear}</span>
              </td>
              <td className="py-2.5 max-sm:hidden">
                <Status tone={vehicleTone[vehicle.status]}>
                  {vehicle.status}
                </Status>
              </td>
              <td className="py-2.5 text-right tabular-nums">
                {formatEuro(vehicle.price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const WRONG_TOTAL = SCENARIOS.find(({ id }) => id === "total") ?? SCENARIOS[0];

function DocumentPreview() {
  const { extracted } = WRONG_TOTAL;
  const [total, setTotal] = useState(extracted.fields.total.value);
  const checks = validateDocument(
    {
      ...extracted,
      fields: {
        ...extracted.fields,
        total: { ...extracted.fields.total, value: total },
      },
    },
    INITIAL_REGISTER,
  ).filter(({ id }) => ["subtotal", "vat", "total"].includes(id));

  return (
    <div className="grid gap-6 sm:grid-cols-[13rem_1fr]">
      <div>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 tabular-nums">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd>{extracted.fields.subtotal.value}</dd>
          <dt className="text-ink-soft">VAT 21%</dt>
          <dd>{extracted.fields.vatAmount.value}</dd>
        </dl>
        <Field label="Total on the invoice" className="mt-5">
          {(props) => (
            <input
              {...props}
              className="control w-full tabular-nums"
              inputMode="decimal"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
            />
          )}
        </Field>
      </div>
      <ul aria-live="polite" className="grid content-start gap-4">
        {checks.map((check) => (
          <li key={check.id} className="flex gap-3">
            {check.passed ? (
              <Check
                size={19}
                aria-label="Passed"
                className="mt-0.5 shrink-0 text-good"
              />
            ) : (
              <TriangleAlert
                size={19}
                aria-label="Failed"
                className="mt-0.5 shrink-0 text-warn"
              />
            )}
            <span>
              {check.label}
              <span className="block text-sm text-ink-soft">
                {check.detail}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const EXAMPLE_LINE = BANK_LINES[0];
const [EXAMPLE_MATCH] = suggestMatches(EXAMPLE_LINE, OPEN_ITEMS);

function ReconciliationPreview() {
  const [decision, setDecision] = useState<"accepted" | "rejected" | null>(
    null,
  );
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="text-2xl heading tabular-nums">
          {formatEuro(EXAMPLE_LINE.amount)}
        </p>
        <p className="font-mono text-sm text-ink-soft">
          {EXAMPLE_LINE.description}
        </p>
      </div>
      <div className="mt-5">
        <SignalList signals={EXAMPLE_MATCH.signals} />
      </div>
      <div className="mt-6 flex min-h-9 flex-wrap items-center gap-3">
        {decision ? (
          <>
            <p role="status">
              {decision === "accepted"
                ? "Matched. The invoice is now paid."
                : "Rejected. The payment stays in the review queue."}
            </p>
            <Button
              variant="quiet"
              size="small"
              onClick={() => setDecision(null)}
            >
              Undo
            </Button>
          </>
        ) : (
          <>
            <Button size="small" onClick={() => setDecision("accepted")}>
              Accept match
            </Button>
            <Button
              size="small"
              variant="secondary"
              onClick={() => setDecision("rejected")}
            >
              Reject
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

const PREVIEWS: {
  slug: ProjectSlug;
  name: string;
  description: string;
  action: string;
  Preview: () => React.ReactNode;
}[] = [
  {
    slug: "dealership-erp",
    name: "Dealership ERP",
    description:
      "Stock, invoices, workshop and parts in one working miniature.",
    action: "Open the full ERP demo",
    Preview: InventoryPreview,
  },
  {
    slug: "document-intelligence",
    name: "Document processing",
    description: "Two digits are swapped in this total. Correct it.",
    action: "Try all six documents",
    Preview: DocumentPreview,
  },
  {
    slug: "financial-reconciliation",
    name: "Bank reconciliation",
    description: "Should this payment be booked on this invoice? Decide.",
    action: "Work through the queue",
    Preview: ReconciliationPreview,
  },
];

export function DemoPreviews() {
  const [activeSlug, setActiveSlug] = useState(PREVIEWS[0].slug);
  const active =
    PREVIEWS.find(({ slug }) => slug === activeSlug) ?? PREVIEWS[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[20rem_1fr] lg:gap-12">
      <ul className="grid content-start">
        {PREVIEWS.map(({ slug, name, description }) => {
          const isActive = slug === activeSlug;
          return (
            <li key={slug} className="border-b border-line first:border-t">
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveSlug(slug)}
                className="group w-full py-5 text-left"
              >
                <span
                  className={cn(
                    "block text-xl heading transition-colors",
                    isActive
                      ? "text-accent"
                      : "text-ink group-hover:text-accent",
                  )}
                >
                  {name}
                </span>
                <span className="mt-1 block text-ink-soft">{description}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col panel">
        <div className="min-h-[23rem] flex-1 p-5 md:p-7">
          <active.Preview />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 md:px-7">
          <p className="text-sm text-ink-soft">
            Simulated, with fictional data
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/projects/${active.slug}`}
              className={buttonClass("quiet", "small")}
            >
              How it works
            </Link>
            <Link
              href={`/demo/${active.slug}`}
              className={buttonClass("primary", "small")}
            >
              {active.action}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Field, SelectField } from "@/components/ui/field";
import { Status } from "@/components/ui/status";
import { formatDate } from "@/lib/dates";
import { queryVehicles, type VehicleQuery } from "@/lib/erp/selectors";
import { VEHICLE_STATUSES, type VehicleStatus } from "@/lib/erp/types";
import { formatEuro } from "@/lib/money";
import { vehicleTone } from "./tones";
import type { Erp } from "./use-erp";
import { VehicleForm } from "./vehicle-form";

const PAGE_SIZE = 8;

const INITIAL_QUERY: VehicleQuery = {
  search: "",
  brand: null,
  model: null,
  status: null,
  sortBy: "stockNumber",
  direction: "ascending",
};

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort();
}

interface InventoryProps {
  erp: Erp;
  /** What to try next, shown above the form. */
  hint: string | null;
  openVehicleId: string | null;
  onOpenVehicle: (id: string | null) => void;
  onOpenInvoice: (id: string) => void;
}

export function Inventory({
  erp,
  hint,
  openVehicleId,
  onOpenVehicle,
  onOpenInvoice,
}: InventoryProps) {
  const { vehicles } = erp.state;
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [page, setPage] = useState(0);

  const matches = queryVehicles(vehicles, query);
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  // An edit can shrink the result while the last page is open.
  const currentPage = Math.min(page, pageCount - 1);
  const rows = matches.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE,
  );
  const openVehicle = vehicles.find(({ id }) => id === openVehicleId);

  function updateQuery(changes: Partial<VehicleQuery>) {
    setQuery({ ...query, ...changes });
    setPage(0);
  }

  function sortableHeader(
    sortBy: VehicleQuery["sortBy"],
    label: ReactNode,
    className?: string,
  ) {
    const isActive = query.sortBy === sortBy;
    const Icon = query.direction === "ascending" ? ArrowUp : ArrowDown;
    return (
      <th
        scope="col"
        aria-sort={isActive ? query.direction : undefined}
        className={`pb-1 font-normal ${className ?? ""}`}
      >
        <button
          type="button"
          onClick={() =>
            updateQuery({
              sortBy,
              direction:
                isActive && query.direction === "ascending"
                  ? "descending"
                  : "ascending",
            })
          }
          className="inline-flex min-h-9 items-center gap-1 hover:text-ink"
        >
          {label}
          <Icon
            size={14}
            aria-hidden
            className={isActive ? "text-accent" : "opacity-0"}
          />
        </button>
      </th>
    );
  }

  const models = uniqueSorted(
    vehicles
      .filter(({ brand }) => !query.brand || brand === query.brand)
      .map(({ model }) => model),
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <Field label="Search" className="max-lg:col-span-2">
          {(props) => (
            <input
              {...props}
              type="search"
              className="control w-full"
              placeholder="Stock number, brand, model or year"
              value={query.search}
              onChange={(event) => updateQuery({ search: event.target.value })}
            />
          )}
        </Field>
        <SelectField
          label="Brand"
          value={query.brand ?? ""}
          onChange={(brand) =>
            updateQuery({ brand: brand || null, model: null })
          }
          options={[
            { value: "", label: "All brands" },
            ...uniqueSorted(vehicles.map(({ brand }) => brand)).map(
              (value) => ({
                value,
                label: value,
              }),
            ),
          ]}
        />
        <SelectField
          label="Model"
          value={query.model ?? ""}
          onChange={(model) => updateQuery({ model: model || null })}
          options={[
            { value: "", label: "All models" },
            ...models.map((value) => ({ value, label: value })),
          ]}
        />
        <SelectField
          label="Status"
          className="max-lg:col-span-2"
          value={query.status ?? ""}
          onChange={(status) =>
            updateQuery({ status: (status || null) as VehicleStatus | null })
          }
          options={[
            { value: "", label: "All statuses" },
            ...VEHICLE_STATUSES.map((value) => ({
              value,
              label: value[0].toUpperCase() + value.slice(1),
            })),
          ]}
        />
      </div>

      {matches.length === 0 ? (
        <div className="grid min-h-80 place-content-center justify-items-center gap-4 text-center">
          <p>
            No motorcycle matches these filters.
            <br />
            <span className="text-ink-soft">
              Try fewer words, or start over with the full list.
            </span>
          </p>
          <Button
            variant="secondary"
            size="small"
            onClick={() => updateQuery(INITIAL_QUERY)}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <table className="mt-6 w-full text-left text-[0.9375rem]">
            <caption className="sr-only">
              Motorcycles in the demonstration
            </caption>
            <thead className="border-b border-line text-sm text-ink-soft">
              <tr>
                {sortableHeader("stockNumber", "Stock number", "max-md:hidden")}
                <th scope="col" className="pb-1 font-normal">
                  Motorcycle
                </th>
                <th scope="col" className="pb-1 font-normal">
                  Status
                </th>
                {sortableHeader("registeredOn", "Registered", "max-lg:hidden")}
                {sortableHeader("price", "Price", "text-right")}
              </tr>
            </thead>
            <tbody>
              {rows.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="relative border-b border-line transition-colors hover:bg-surface-hover"
                >
                  <td className="py-3 pl-1 font-mono text-[0.8125rem] text-ink-soft max-md:hidden">
                    {vehicle.stockNumber}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => onOpenVehicle(vehicle.id)}
                      className="text-left font-medium after:absolute after:inset-0"
                    >
                      {vehicle.brand} {vehicle.model}
                      <span className="block font-normal text-ink-soft sm:inline sm:pl-2">
                        {vehicle.modelYear}
                      </span>
                    </button>
                  </td>
                  <td className="py-3">
                    <Status tone={vehicleTone[vehicle.status]}>
                      {vehicle.status}
                    </Status>
                  </td>
                  <td className="py-3 text-ink-soft max-lg:hidden">
                    {formatDate(vehicle.registeredOn)}
                  </td>
                  <td className="py-3 pr-1 text-right tabular-nums">
                    {formatEuro(vehicle.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav
            aria-label="Inventory pages"
            className="mt-4 flex items-center justify-between gap-4 text-sm text-ink-soft"
          >
            <p aria-live="polite">
              {currentPage * PAGE_SIZE + 1} to{" "}
              {currentPage * PAGE_SIZE + rows.length} of {matches.length}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="small"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft size={16} aria-hidden /> Previous
              </Button>
              <Button
                variant="secondary"
                size="small"
                disabled={currentPage === pageCount - 1}
                onClick={() => setPage(currentPage + 1)}
              >
                Next <ChevronRight size={16} aria-hidden />
              </Button>
            </div>
          </nav>
        </>
      )}

      <Drawer
        title={
          openVehicle
            ? `${openVehicle.brand} ${openVehicle.model}`
            : "Motorcycle"
        }
        isOpen={openVehicle !== undefined}
        onClose={() => onOpenVehicle(null)}
      >
        {openVehicle ? (
          <VehicleForm
            key={openVehicle.id}
            vehicle={openVehicle}
            erp={erp}
            hint={hint}
            onOpenInvoice={onOpenInvoice}
          />
        ) : null}
      </Drawer>
    </div>
  );
}

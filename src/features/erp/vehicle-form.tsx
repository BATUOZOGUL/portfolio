"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Status } from "@/components/ui/status";
import { formatDate } from "@/lib/dates";
import { describeSale, invoiceOfVehicle } from "@/lib/erp/effects";
import {
  type ErpState,
  type Vehicle,
  VEHICLE_LOCATIONS,
  VEHICLE_STATUSES,
  type VehicleLocation,
  type VehicleStatus,
} from "@/lib/erp/types";
import { formatEuro, parseEuro, toDecimalString } from "@/lib/money";
import { vehicleTone } from "./tones";
import type { Erp } from "./use-erp";

interface VehicleFormProps {
  vehicle: Vehicle;
  erp: Erp;
  hint: string | null;
  onOpenInvoice: (id: string) => void;
}

export function VehicleForm({
  vehicle,
  erp,
  hint,
  onOpenInvoice,
}: VehicleFormProps) {
  const [price, setPrice] = useState(toDecimalString(vehicle.price));
  const [mileage, setMileage] = useState(String(vehicle.mileageKm));
  const [location, setLocation] = useState(vehicle.location);
  const [status, setStatus] = useState(vehicle.status);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [beforeSale, setBeforeSale] = useState<ErpState | null>(null);

  const isLocked = vehicle.status === "sold";
  const parsedPrice = parseEuro(price);
  const parsedMileage = /^\d+$/.test(mileage.trim()) ? Number(mileage) : null;
  const invoice = invoiceOfVehicle(erp.state, vehicle.id);

  async function save(event: FormEvent) {
    event.preventDefault();
    setHasSubmitted(true);
    if (parsedPrice === null || parsedMileage === null) return;
    const before = erp.state;
    const isSaved = await erp.run({
      type: "update-vehicle",
      vehicleId: vehicle.id,
      changes: {
        price: parsedPrice,
        mileageKm: parsedMileage,
        location,
        status,
      },
    });
    if (isSaved && status === "sold") setBeforeSale(before);
  }

  return (
    <div className="grid gap-6">
      {hint && !isLocked ? (
        <p className="border-l-2 border-accent pl-4">{hint}</p>
      ) : null}
      <dl className="grid grid-cols-2 gap-4 text-[0.9375rem]">
        {[
          ["Stock number", vehicle.stockNumber],
          ["Model year", vehicle.modelYear],
          ["First registered", formatDate(vehicle.registeredOn)],
          ["Received", formatDate(vehicle.receivedOn)],
        ].map(([term, detail]) => (
          <div key={term}>
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
        <div>
          <dt className="text-sm text-ink-soft">Status</dt>
          <dd>
            <Status tone={vehicleTone[vehicle.status]}>{vehicle.status}</Status>
          </dd>
        </div>
      </dl>

      {isLocked ? (
        <div className="border-t border-line pt-5">
          <p>
            Sold on {formatDate(vehicle.soldOn ?? "")} for{" "}
            {formatEuro(vehicle.price)}.
          </p>
          <p className="mt-2 text-ink-soft">
            {invoice
              ? `Invoice ${invoice.number} exists, so the record is locked. `
              : null}
            A correction would need a credit note.
          </p>
          {beforeSale ? (
            <table className="mt-6 w-full text-left text-[0.9375rem]">
              <caption className="mb-1 text-left heading">
                What this one save changed
              </caption>
              <thead className="text-sm text-ink-soft">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 font-normal">
                    Record
                  </th>
                  <th scope="col" className="py-2 pl-3 font-normal">
                    Before
                  </th>
                  <th scope="col" className="py-2 pl-3 font-normal">
                    After
                  </th>
                </tr>
              </thead>
              <tbody>
                {describeSale(beforeSale, erp.state, vehicle.id).map(
                  ({ label, before, after }) => (
                    <tr key={label} className="border-b border-line">
                      <th scope="row" className="py-2.5 font-normal">
                        {label}
                      </th>
                      <td className="py-2.5 pl-3 text-ink-soft tabular-nums">
                        {before}
                      </td>
                      <td className="py-2.5 pl-3 font-medium tabular-nums">
                        {after}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          ) : null}
          {invoice ? (
            <Button
              className="mt-5"
              variant="secondary"
              onClick={() => onOpenInvoice(invoice.id)}
            >
              Open {invoice.number} in Finance
            </Button>
          ) : null}
        </div>
      ) : (
        <form
          onSubmit={save}
          noValidate
          className="grid gap-4 border-t border-line pt-5"
        >
          <Field
            label="Asking price in euros"
            error={
              hasSubmitted && parsedPrice === null
                ? "Enter an amount such as 7450.00"
                : null
            }
          >
            {(props) => (
              <input
                {...props}
                className="control w-full tabular-nums"
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            )}
          </Field>
          <Field
            label="Mileage in km"
            error={
              hasSubmitted && parsedMileage === null
                ? "Enter a whole number"
                : null
            }
          >
            {(props) => (
              <input
                {...props}
                className="control w-full tabular-nums"
                inputMode="numeric"
                value={mileage}
                onChange={(event) => setMileage(event.target.value)}
              />
            )}
          </Field>
          <SelectField
            label="Location"
            value={location}
            onChange={(value) => setLocation(value as VehicleLocation)}
            options={VEHICLE_LOCATIONS.map((value) => ({
              value,
              label: value,
            }))}
          />
          <SelectField
            label="Status"
            value={status}
            onChange={(value) => setStatus(value as VehicleStatus)}
            options={VEHICLE_STATUSES.map((value) => ({
              value,
              label: value[0].toUpperCase() + value.slice(1),
            }))}
          />
          {status === "sold" ? (
            <p className="text-sm text-ink-soft">
              Saving also creates a sales invoice and locks this record.
            </p>
          ) : null}
          <Button type="submit" disabled={erp.isSaving}>
            {erp.isSaving ? "Saving" : "Save changes"}
          </Button>
        </form>
      )}
      {erp.feedback ? (
        <p
          role={erp.feedback.tone === "bad" ? "alert" : undefined}
          className={erp.feedback.tone === "bad" ? "text-bad" : "text-good"}
        >
          {erp.feedback.text}
        </p>
      ) : null}
    </div>
  );
}

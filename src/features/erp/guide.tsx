"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { stockLevel } from "@/lib/erp/selectors";
import type { ErpState } from "@/lib/erp/types";

/** The tyre job needs more rear tyres than there are. */
const SHORTAGE_ORDER = "WO-325";

export type Guide = { id: "sale"; vehicleId: string } | { id: "shortage" };

export function startSale(state: ErpState): Guide | null {
  const vehicle = state.vehicles.find(({ status }) => status === "available");
  return vehicle ? { id: "sale", vehicleId: vehicle.id } : null;
}

/** The next step follows from the records, so it is right after any detour. */
export function nextStep(guide: Guide, state: ErpState): string {
  if (guide.id === "sale") {
    const vehicle = state.vehicles.find(({ id }) => id === guide.vehicleId);
    if (vehicle?.status !== "sold") {
      return `Open the ${vehicle?.brand} ${vehicle?.model} (${vehicle?.stockNumber}) in Inventory, set its status to Sold and save.`;
    }
    return "Sold. One save changed stock and accounts together. The new invoice is open in Finance until a payment is matched.";
  }

  const order = state.workOrders.find(
    ({ number }) => number === SHORTAGE_ORDER,
  );
  if (order?.status === "completed") {
    return "Solved. The delivery and the used parts are both in the list of movements. Select the rear tyre to see them.";
  }
  const missing = order?.parts.find(
    ({ partId, quantity }) => stockLevel(state, partId) < quantity,
  );
  const part = state.parts.find(({ id }) => id === missing?.partId);
  return part
    ? `Complete the tyre job ${SHORTAGE_ORDER}. The system refuses, because a part is missing. Then receive a delivery of ${part.name}.`
    : `The parts are there. Complete the tyre job ${SHORTAGE_ORDER} again.`;
}

export function GuideBar({
  guide,
  state,
  onStart,
  onClose,
}: {
  guide: Guide | null;
  state: ErpState;
  onStart: (guide: Guide | null) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 text-[0.9375rem] md:px-6">
      {guide ? (
        <>
          <p aria-live="polite" className="min-w-0 flex-1 basis-64">
            {nextStep(guide, state)}
          </p>
          <Button variant="quiet" size="small" onClick={onClose}>
            <X size={15} aria-hidden /> Close guide
          </Button>
        </>
      ) : (
        <>
          <p className="text-ink-soft">Start with a task, or look around.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="small" onClick={() => onStart(startSale(state))}>
              Try a sale
            </Button>
            <Button
              size="small"
              variant="secondary"
              onClick={() => onStart({ id: "shortage" })}
            >
              Resolve a parts shortage
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

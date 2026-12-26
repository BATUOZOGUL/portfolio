"use client";

import {
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Tabs } from "@/components/ui/tabs";
import { partsBelowMinimum, unmatchedLines } from "@/lib/erp/selectors";
import { Dashboard } from "./dashboard";
import { Finance } from "./finance";
import { type Guide, GuideBar } from "./guide";
import { Inventory } from "./inventory";
import { type Erp, useErp } from "./use-erp";
import { Workshop } from "./workshop";

type View = "dashboard" | "inventory" | "finance" | "workshop";

function StatusBar({ erp }: { erp: Erp }) {
  const { isSaving, feedback, isOffline, setIsOffline } = erp;
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line bg-raised px-4 py-2 text-sm md:px-6">
      <p role="status" className="flex items-center gap-2">
        {isSaving ? (
          <>
            <LoaderCircle size={16} aria-hidden className="animate-spin" />{" "}
            Saving
          </>
        ) : feedback ? (
          <>
            {feedback.tone === "good" ? (
              <CircleCheck
                size={16}
                aria-hidden
                className="shrink-0 text-good"
              />
            ) : (
              <CircleAlert
                size={16}
                aria-hidden
                className="shrink-0 text-bad"
              />
            )}
            {feedback.text}
          </>
        ) : (
          <span className="text-ink-soft">
            Changes stay in this browser tab until you reset or reload.
          </span>
        )}
      </p>
      <label className="flex min-h-8 cursor-pointer items-center gap-2 text-ink-soft">
        <input
          type="checkbox"
          className="size-4 accent-accent"
          checked={isOffline}
          onChange={(event) => setIsOffline(event.target.checked)}
        />
        Simulate a lost connection
      </label>
    </div>
  );
}

export function ErpDemo() {
  const erp = useErp();
  const [view, setView] = useState<View>("dashboard");
  const [guide, setGuide] = useState<Guide | null>(null);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  // Changing the key on reset clears the filters and forms inside each view.
  const [session, setSession] = useState(0);

  function open(next: View) {
    setView(next);
    setVehicleId(null);
    setInvoiceId(null);
  }

  function reset() {
    erp.reset();
    open("dashboard");
    setGuide(null);
    setSession(session + 1);
  }

  function startGuide(next: Guide | null) {
    setGuide(next);
    if (next?.id === "sale") {
      open("inventory");
      setVehicleId(next.vehicleId);
    } else if (next) {
      open("workshop");
    }
  }

  function openInvoice(id: string) {
    open("finance");
    setInvoiceId(id);
  }

  return (
    <DemoFrame
      title="Miniature dealership ERP"
      notice="Simulated portfolio demonstration with synthetic data. Not connected to ARN Motors."
      actions={
        <Button variant="secondary" size="small" onClick={reset}>
          <RotateCcw size={15} aria-hidden /> Reset demo
        </Button>
      }
    >
      <GuideBar
        guide={guide}
        state={erp.state}
        onStart={startGuide}
        onClose={() => setGuide(null)}
      />
      <Tabs<View>
        label="ERP modules"
        active={view}
        onChange={open}
        tabs={[
          { id: "dashboard", label: "Dashboard" },
          { id: "inventory", label: "Inventory" },
          {
            id: "finance",
            label: "Finance",
            badge: unmatchedLines(erp.state).length,
          },
          {
            id: "workshop",
            label: "Workshop and parts",
            badge: partsBelowMinimum(erp.state).length,
          },
        ]}
      >
        <div key={session} className="min-h-[34rem]">
          {view === "dashboard" ? (
            <Dashboard state={erp.state} onOpen={open} />
          ) : null}
          {view === "inventory" ? (
            <Inventory
              erp={erp}
              hint={
                guide?.id === "sale"
                  ? "Set the status to Sold and save. Then see what else changed."
                  : null
              }
              openVehicleId={vehicleId}
              onOpenVehicle={setVehicleId}
              onOpenInvoice={openInvoice}
            />
          ) : null}
          {view === "finance" ? (
            <Finance erp={erp} highlightedId={invoiceId} />
          ) : null}
          {view === "workshop" ? <Workshop erp={erp} /> : null}
        </div>
      </Tabs>
      <StatusBar erp={erp} />
    </DemoFrame>
  );
}

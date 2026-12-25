"use client";

import { Check, Lock, Power, RotateCcw, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Segmented } from "@/components/ui/segmented";
import { Status, type Tone } from "@/components/ui/status";
import { cn } from "@/lib/cn";
import {
  advance,
  canAct,
  isFinished,
  judge,
  PEOPLE,
  start,
  STEPS,
  stop,
  tryEveryOrder,
  type Person,
  type Status as PersonStatus,
  type Way,
  type World,
} from "@/lib/collision/collision";

const NAMES: Record<Person, { name: string; invoice: string }> = {
  sam: { name: "Sam", invoice: "Invoice 1042" },
  noor: { name: "Noor", invoice: "Invoice 1043" },
};

const STATUS: Record<PersonStatus, { tone: Tone; text: string }> = {
  ready: { tone: "neutral", text: "Not started" },
  working: { tone: "info", text: "Working" },
  waiting: { tone: "warn", text: "Waiting for the lock" },
  done: { tone: "good", text: "Finished" },
  refused: { tone: "neutral", text: "Refused, nothing left" },
  stopped: { tone: "bad", text: "Stopped" },
};

function PersonSteps({
  world,
  person,
  onStep,
}: {
  world: World;
  person: Person;
  onStep: () => void;
}) {
  const { status, finished, read } = world.people[person];
  const { name, invoice } = NAMES[person];
  return (
    <section aria-label={name} className="flex flex-col p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-xl heading">{name}</h3>
        <Status tone={STATUS[status].tone}>{STATUS[status].text}</Status>
      </div>
      <p className="text-ink-soft">Uses the payment for {invoice}</p>
      <ol className="mt-5 mb-6 grid gap-3">
        {STEPS[world.way].map((step, index) => {
          const isDone = index < finished;
          return (
            <li key={step} className="flex gap-3">
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[3px] border",
                  isDone
                    ? "border-accent bg-accent text-accent-contrast"
                    : "border-line-strong",
                )}
              >
                {isDone ? <Check size={14} aria-label="Done" /> : null}
              </span>
              <span className={isDone ? undefined : "text-ink-soft"}>
                {step}
                {index === 0 && read !== null ? (
                  <span className="block text-sm text-ink-soft">
                    Read: €{read}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
      <Button
        className="mt-auto self-start"
        aria-label={`Next step for ${name}`}
        disabled={!canAct(world, person)}
        onClick={onStep}
      >
        Next step
      </Button>
    </section>
  );
}

export function CollisionDemo() {
  const [world, setWorld] = useState(() => start("usual"));
  const [everyOrder] = useState(() => ({
    usual: tryEveryOrder("usual"),
    ledger: tryEveryOrder("ledger"),
  }));
  const finished = isFinished(world);
  const verdict = finished ? judge(world) : null;
  const { orders, wrong } = everyOrder[world.way];
  const hasStarted = PEOPLE.some(
    (person) => world.people[person].status !== "ready",
  );

  return (
    <DemoFrame
      title="Two people, one payment"
      notice="A model of the database that runs in your browser"
      actions={
        <Button
          variant="secondary"
          size="small"
          disabled={!hasStarted}
          onClick={() => setWorld(start(world.way))}
        >
          <RotateCcw size={15} aria-hidden />
          Start again
        </Button>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
        <Segmented
          label="How the program works"
          value={world.way}
          onChange={(way: Way) => setWorld(start(way))}
          options={[
            { value: "usual", label: "Usual way" },
            { value: "ledger", label: "Ledger" },
          ]}
        />
        <Button
          variant="danger"
          size="small"
          disabled={!hasStarted || finished}
          onClick={() => setWorld(stop(world))}
        >
          <Power size={15} aria-hidden />
          Pull the plug
        </Button>
      </div>

      <dl className="grid border-b border-line bg-raised sm:grid-cols-3">
        <div className="px-5 py-4 md:px-6">
          <dt className="text-sm text-ink-soft">Payment of €100</dt>
          <dd className="flex items-center gap-2 text-2xl heading tabular-nums">
            €{world.left} left
            {world.lock ? (
              <span className="flex items-center gap-1 text-sm font-normal text-warn">
                <Lock size={14} aria-hidden />
                {NAMES[world.lock].name}
              </span>
            ) : null}
          </dd>
        </div>
        {PEOPLE.map((person) => (
          <div
            key={person}
            className="border-line px-5 py-4 max-sm:border-t sm:border-l md:px-6"
          >
            <dt className="text-sm text-ink-soft">
              {NAMES[person].invoice}, €100
            </dt>
            <dd
              className={cn(
                "text-2xl heading",
                world.paid[person] ? "text-good" : undefined,
              )}
            >
              {world.paid[person] ? "Paid" : "Open"}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid sm:grid-cols-2 [&>*+*]:border-line max-sm:[&>*+*]:border-t sm:[&>*+*]:border-l">
        {PEOPLE.map((person) => (
          <PersonSteps
            key={person}
            world={world}
            person={person}
            onStep={() => setWorld(advance(world, person))}
          />
        ))}
      </div>

      <div
        role="status"
        className="flex min-h-20 items-start gap-3 border-t border-line px-5 py-5 md:px-6"
      >
        {verdict ? (
          <>
            {verdict.right ? (
              <Check
                size={22}
                aria-label="Right"
                className="mt-0.5 shrink-0 text-good"
              />
            ) : (
              <TriangleAlert
                size={22}
                aria-label="Wrong"
                className="mt-0.5 shrink-0 text-bad"
              />
            )}
            <p className="text-lg">{verdict.text}</p>
          </>
        ) : (
          <p className="text-ink-soft">
            {hasStarted
              ? "You decide who goes next. You can also stop the program halfway."
              : "Give both people their first step, and then finish them one after the other."}
          </p>
        )}
      </div>
      <p className="border-t border-line bg-raised px-5 py-4 text-sm text-ink-soft md:px-6">
        There are {orders} possible orders here.{" "}
        {wrong
          ? `${wrong} of them end wrong. The other ${orders - wrong} look fine, and that is why a simple test does not find the mistake.`
          : "None of them ends wrong."}
      </p>
    </DemoFrame>
  );
}

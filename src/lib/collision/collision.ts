/**
 * Two people use one payment of €100 for two different invoices, step by step.
 *
 * This is a small model of what a database does, for the visitor to play with. The measurements of
 * the real program are in src/content/lab.ts.
 */

export type Way = "usual" | "ledger";
export type Person = "sam" | "noor";
export type Status =
  "ready" | "working" | "waiting" | "done" | "refused" | "stopped";

export const PEOPLE: readonly Person[] = ["sam", "noor"];
export const AMOUNT = 100;

export const STEPS: Record<Way, readonly string[]> = {
  usual: [
    "Read what is left of the payment",
    "Take €100 from the payment",
    "Mark the invoice as paid",
  ],
  ledger: [
    "Lock the payment and read what is left",
    "Take €100 from the payment",
    "Mark the invoice as paid",
    "Commit both changes at once",
  ],
};

interface PersonState {
  status: Status;
  /** Number of finished steps. */
  finished: number;
  /** What this person read, which can be out of date by now. */
  read: number | null;
}

export interface World {
  way: Way;
  /** What everybody can see. */
  left: number;
  paid: Record<Person, boolean>;
  /** Who holds the payment. Only the ledger locks. */
  lock: Person | null;
  people: Record<Person, PersonState>;
}

export function start(way: Way): World {
  const person: PersonState = { status: "ready", finished: 0, read: null };
  return {
    way,
    left: AMOUNT,
    paid: { sam: false, noor: false },
    lock: null,
    people: { sam: person, noor: person },
  };
}

export const other = (person: Person): Person =>
  person === "sam" ? "noor" : "sam";

export function canAct(world: World, person: Person): boolean {
  const { status } = world.people[person];
  return status === "ready" || status === "working";
}

export function isFinished(world: World): boolean {
  return PEOPLE.every((person) =>
    ["done", "refused", "stopped"].includes(world.people[person].status),
  );
}

function update(
  world: World,
  person: Person,
  change: Partial<PersonState>,
): World {
  return {
    ...world,
    people: {
      ...world.people,
      [person]: { ...world.people[person], ...change },
    },
  };
}

/** Do the next step of one person. */
export function advance(world: World, person: Person): World {
  if (!canAct(world, person)) return world;
  return world.way === "usual"
    ? advanceUsual(world, person)
    : advanceLedger(world, person);
}

function advanceUsual(world: World, person: Person): World {
  const { finished, read } = world.people[person];
  if (finished === 0) {
    return update(world, person, {
      finished: 1,
      read: world.left,
      status: world.left < AMOUNT ? "refused" : "working",
    });
  }
  if (finished === 1) {
    // Calculated from what was read before, not from what is there now.
    const left = (read ?? 0) - AMOUNT;
    return update({ ...world, left }, person, { finished: 2 });
  }
  const paid = { ...world.paid, [person]: true };
  return update({ ...world, paid }, person, { finished: 3, status: "done" });
}

function advanceLedger(world: World, person: Person): World {
  const { finished } = world.people[person];
  if (finished === 0) {
    if (world.lock) return update(world, person, { status: "waiting" });
    if (world.left < AMOUNT) {
      return update(world, person, {
        finished: 1,
        read: world.left,
        status: "refused",
      });
    }
    return update({ ...world, lock: person }, person, {
      finished: 1,
      read: world.left,
      status: "working",
    });
  }
  // Until the commit, nobody else sees a change.
  if (finished < 3) return update(world, person, { finished: finished + 1 });
  const committed = {
    ...world,
    left: world.left - AMOUNT,
    paid: { ...world.paid, [person]: true },
  };
  return release(
    update(committed, person, { finished: 4, status: "done" }),
    person,
  );
}

/** Give the payment free. Whoever was waiting continues by itself. */
function release(world: World, person: Person): World {
  const free = { ...world, lock: null };
  const next = other(person);
  if (free.people[next].status !== "waiting") return free;
  return advanceLedger(update(free, next, { status: "ready" }), next);
}

/** Pull the plug. The database undoes what was not committed. */
export function stop(world: World): World {
  return PEOPLE.filter(
    (person) => !["done", "refused"].includes(world.people[person].status),
  ).reduce<World>((now, person) => update(now, person, { status: "stopped" }), {
    ...world,
    lock: null,
  });
}

export interface Verdict {
  right: boolean;
  text: string;
}

/** Compare the money that was taken with the invoices that were paid. */
export function judge(world: World): Verdict {
  const paid = PEOPLE.filter((person) => world.paid[person]).length;
  const taken = AMOUNT - world.left;
  if (paid * AMOUNT > taken) {
    return {
      right: false,
      text: `€${paid * AMOUNT} of invoices is paid with €${taken} of money.`,
    };
  }
  if (paid * AMOUNT < taken) {
    return {
      right: false,
      text: "€100 is gone from the payment, but no invoice is paid.",
    };
  }
  if (paid === 0) {
    return {
      right: true,
      text: "Nothing was booked, so both can simply try again.",
    };
  }
  const refused = PEOPLE.some(
    (person) => world.people[person].status === "refused",
  );
  return {
    right: true,
    text: refused
      ? "One invoice is paid. The second person hears that the money is already used."
      : "One invoice is paid with one payment.",
  };
}

/** Try every order in which the two can take their steps, without stopping the program. */
export function tryEveryOrder(way: Way): { orders: number; wrong: number } {
  const result = { orders: 0, wrong: 0 };
  const follow = (world: World) => {
    if (isFinished(world)) {
      result.orders += 1;
      if (!judge(world).right) result.wrong += 1;
      return;
    }
    for (const person of PEOPLE) {
      if (canAct(world, person)) follow(advance(world, person));
    }
  };
  follow(start(way));
  return result;
}

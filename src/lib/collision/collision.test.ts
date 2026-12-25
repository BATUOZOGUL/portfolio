import { describe, expect, it } from "vitest";
import {
  advance,
  canAct,
  isFinished,
  judge,
  PEOPLE,
  start,
  stop,
  tryEveryOrder,
  type Person,
  type Way,
  type World,
} from "./collision";

const run = (way: Way, ...order: Person[]) => order.reduce(advance, start(way));

/** Every situation that can occur, each once per way to get there. */
function* everySituation(world: World): Generator<World> {
  yield world;
  for (const person of PEOPLE) {
    if (canAct(world, person)) yield* everySituation(advance(world, person));
  }
}

describe("two people, one payment", () => {
  it("pays two invoices when both read before one writes", () => {
    const world = run("usual", "sam", "noor", "sam", "noor", "sam", "noor");
    expect(isFinished(world)).toBe(true);
    expect(judge(world)).toEqual({
      right: false,
      text: "€200 of invoices is paid with €100 of money.",
    });
  });

  it("goes well the usual way when one is finished first", () => {
    const world = run("usual", "sam", "sam", "sam", "noor");
    expect(world.people.noor.status).toBe("refused");
    expect(judge(world).right).toBe(true);
  });

  it("lets the second person wait and then sees the new amount", () => {
    const waiting = run("ledger", "sam", "noor", "sam", "sam");
    expect(waiting.people.noor.status).toBe("waiting");
    expect(waiting.left).toBe(100);
    const world = advance(waiting, "sam");
    expect(world.people.noor).toMatchObject({ status: "refused", read: 0 });
    expect(judge(world).right).toBe(true);
  });

  it("loses the money when the usual way stops between two changes", () => {
    const world = stop(run("usual", "sam", "sam"));
    expect(judge(world).text).toContain("no invoice is paid");
  });

  it("is never wrong with the ledger, in any order and stopped at any moment", () => {
    let situations = 0;
    for (const world of everySituation(start("ledger"))) {
      situations += 1;
      expect(judge(stop(world)).right).toBe(true);
      if (isFinished(world)) expect(judge(world).right).toBe(true);
    }
    expect(situations).toBeGreaterThan(10);
    expect(tryEveryOrder("ledger").wrong).toBe(0);
  });

  it("is sometimes right and sometimes wrong the usual way", () => {
    const { orders, wrong } = tryEveryOrder("usual");
    expect(wrong).toBeGreaterThan(0);
    expect(wrong).toBeLessThan(orders);
  });
});

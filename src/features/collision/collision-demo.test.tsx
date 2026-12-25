import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CollisionDemo } from "./collision-demo";

const next = (name: string) =>
  screen.getByRole("button", { name: `Next step for ${name}` });

describe("collision demo", () => {
  it("shows the double payment, and how the ledger prevents it", async () => {
    const user = userEvent.setup();
    render(<CollisionDemo />);
    for (const name of ["Sam", "Noor", "Sam", "Noor", "Sam", "Noor"]) {
      await user.click(next(name));
    }
    expect(screen.getByRole("status")).toHaveTextContent(
      "€200 of invoices is paid with €100 of money.",
    );

    await user.click(screen.getByRole("radio", { name: "Ledger" }));
    await user.click(next("Sam"));
    await user.click(next("Noor"));
    expect(next("Noor")).toBeDisabled();
    expect(
      within(screen.getByRole("region", { name: "Noor" })).getByText(
        "Waiting for the lock",
      ),
    ).toBeVisible();
    for (let step = 0; step < 3; step += 1) await user.click(next("Sam"));
    expect(screen.getByRole("status")).toHaveTextContent(
      "One invoice is paid.",
    );
  });

  it("can stop the program between two changes", async () => {
    const user = userEvent.setup();
    render(<CollisionDemo />);
    await user.click(next("Sam"));
    await user.click(next("Sam"));
    await user.click(screen.getByRole("button", { name: "Pull the plug" }));
    expect(screen.getByRole("status")).toHaveTextContent("no invoice is paid");
  });
});

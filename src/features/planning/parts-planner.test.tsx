import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PartsPlanner } from "./parts-planner";

const quantity = () =>
  Number(
    within(screen.getByRole("group", { name: "Pieces to order" })).getByRole(
      "status",
    ).textContent,
  );

describe("parts planner", () => {
  it("orders more when more certainty is wanted or deliveries are late", async () => {
    const user = userEvent.setup();
    render(<PartsPlanner />);
    await user.click(screen.getByRole("button", { name: /^Battery/ }));
    const start = quantity();
    fireEvent.change(screen.getByLabelText("Wanted certainty"), {
      target: { value: "99" },
    });
    const certain = quantity();
    expect(certain).toBeGreaterThan(start);
    fireEvent.change(screen.getByLabelText("Suppliers deliver late"), {
      target: { value: "2" },
    });
    expect(quantity()).toBeGreaterThan(certain);
  });

  it("asks for an earlier delivery when an order would come too late", async () => {
    const user = userEvent.setup();
    render(<PartsPlanner />);
    await user.click(screen.getByRole("button", { name: /^Battery/ }));
    expect(
      screen.getByText("An earlier delivery is needed."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Oil filter/ }));
    expect(
      screen.queryByText("An earlier delivery is needed."),
    ).not.toBeInTheDocument();
  });

  it("lets a person change, approve and undo an order", async () => {
    const user = userEvent.setup();
    render(<PartsPlanner />);
    await user.click(screen.getByRole("button", { name: /^Battery/ }));
    const suggested = quantity();
    await user.click(screen.getByRole("button", { name: "One pack more" }));
    expect(quantity()).toBe(suggested + 1);
    expect(
      screen.getByText(`${suggested + 1} × Battery 12 V`),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Approve order for Halvorsen Bikes" }),
    );
    expect(
      screen.getByText(/Halvorsen Bikes approved for/),
    ).toBeInTheDocument();
    expect(quantity()).toBe(0);

    await user.click(
      screen.getByRole("button", { name: "Undo last approval" }),
    );
    expect(quantity()).toBe(suggested);
  });
});

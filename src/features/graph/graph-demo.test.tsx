import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { GraphDemo } from "./graph-demo";

describe("graph demonstration", () => {
  it("explains a conflict and solves the graph", async () => {
    const user = userEvent.setup();
    render(<GraphDemo />);
    await user.click(screen.getByRole("button", { name: "Alg, no colour" }));
    await user.click(screen.getByRole("button", { name: "Stat, no colour" }));
    expect(
      screen.getByText(/Alg and Stat are connected and both teal/),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Solve from scratch" }),
    );
    expect(screen.getByText("Valid with 3 colours")).toBeInTheDocument();
  });
});

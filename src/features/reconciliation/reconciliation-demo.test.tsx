import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ReconciliationDemo } from "./reconciliation-demo";

describe("reconciliation demonstration", () => {
  it("accepts a match and undoes it", async () => {
    const user = userEvent.setup();
    render(<ReconciliationDemo />);
    await user.click(screen.getByRole("button", { name: "Accept match" }));
    expect(screen.getByText("1 of 10 bank lines handled")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo decision" }));
    expect(screen.getByText("0 of 10 bank lines handled")).toBeInTheDocument();
    expect(screen.getByText(/Reopened for review/)).toBeInTheDocument();
  });

  it("explains an ambiguous payment and offers both documents", async () => {
    const user = userEvent.setup();
    render(<ReconciliationDemo />);
    await user.click(
      screen.getByRole("button", { name: /Transfer, thank you/ }),
    );
    expect(screen.getByText(/fit equally well/)).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Accept match" }),
    ).toHaveLength(2);
  });

  it("books a split only when the parts add up", async () => {
    const user = userEvent.setup();
    render(<ReconciliationDemo />);
    await user.click(
      screen.getByRole("button", { name: /Noordlicht Parts invoices/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Choose or split by hand" }),
    );
    const book = screen.getByRole("button", { name: "Book this split" });
    await user.click(screen.getByRole("checkbox", { name: /NP-901/ }));
    await user.click(screen.getByRole("checkbox", { name: /NP-914/ }));
    expect(book).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: /NP-922/ }));
    expect(book).toBeEnabled();
    await user.click(book);
    expect(
      screen.getByText(/Allocated by hand to NP-901, NP-914, NP-922/),
    ).toBeInTheDocument();
  });
});

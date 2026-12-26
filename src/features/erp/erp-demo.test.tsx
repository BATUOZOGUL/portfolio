import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ErpDemo } from "./erp-demo";

/** The demo imitates a server, so answers take a moment. */
const PATIENCE = { timeout: 4000 };

describe("ERP demonstration", () => {
  it("filters the inventory and shows an empty state", async () => {
    const user = userEvent.setup();
    render(<ErpDemo />);
    await user.click(screen.getByRole("tab", { name: "Inventory" }));
    expect(screen.getByText(/of 44$/)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Brand"), "Ostrel");
    expect(screen.queryByText(/Norvane Fjord/)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Search"), "nothing like this");
    expect(screen.getByText(/No motorcycle matches/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText(/of 44$/)).toBeInTheDocument();
  });

  it("guides a sale from the motorcycle to its invoice", async () => {
    const user = userEvent.setup();
    render(<ErpDemo />);
    await user.click(screen.getByRole("button", { name: "Try a sale" }));
    const drawer = within(await screen.findByRole("dialog"));
    await user.selectOptions(drawer.getByLabelText("Status"), "sold");
    await user.click(drawer.getByRole("button", { name: "Save changes" }));

    await drawer.findByText("What this one save changed", {}, PATIENCE);
    await user.click(
      drawer.getByRole("button", { name: "Open INV-3001 in Finance" }),
    );
    expect(screen.getByRole("tab", { name: /Finance/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const row = screen.getByText("INV-3001").closest("tr")!;
    expect(row).toHaveFocus();
    expect(within(row).getByText("open")).toBeInTheDocument();
  });

  it("guides through a shortage and follows the records", async () => {
    const user = userEvent.setup();
    render(<ErpDemo />);
    await user.click(
      screen.getByRole("button", { name: "Resolve a parts shortage" }),
    );
    expect(screen.getByText(/The system refuses/)).toBeInTheDocument();
    const part = screen
      .getByRole("button", { name: /Rear tyre/ })
      .closest("li")!;
    await user.click(within(part).getByRole("button", { name: "Receive" }));
    await screen.findByText(/The parts are there/, {}, PATIENCE);
  });

  it("refuses a job without parts, then completes it after a delivery", async () => {
    const user = userEvent.setup();
    render(<ErpDemo />);
    await user.click(screen.getByRole("tab", { name: /Workshop/ }));
    const job = screen.getByText("New tyres, front and rear").closest("li")!;
    const complete = () =>
      within(job).getByRole("button", { name: /Complete/ });

    await user.click(complete());
    await screen.findByText(
      /Rear tyre 180\/55: 2 needed, 1 in stock/,
      {},
      PATIENCE,
    );

    const part = screen
      .getByRole("button", { name: /Rear tyre/ })
      .closest("li")!;
    await user.click(within(part).getByRole("button", { name: "Receive" }));
    await screen.findByText(/5 × Rear tyre 180\/55 received/, {}, PATIENCE);

    await user.click(complete());
    await screen.findByText(/WO-325 completed/, {}, PATIENCE);
  });

  it("keeps the data unchanged when the connection is lost, and resets", async () => {
    const user = userEvent.setup();
    render(<ErpDemo />);
    await user.click(screen.getByRole("tab", { name: /Workshop/ }));
    await user.click(screen.getByLabelText("Simulate a lost connection"));
    await user.click(screen.getAllByRole("button", { name: "Start job" })[0]);
    await screen.findByText(/could not be reached/, {}, PATIENCE);
    expect(screen.getAllByRole("button", { name: "Start job" })).toHaveLength(
      2,
    );

    await user.click(screen.getByRole("button", { name: /Reset demo/ }));
    expect(screen.getByRole("tab", { name: "Dashboard" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByLabelText("Simulate a lost connection"),
    ).not.toBeChecked();
  });
});

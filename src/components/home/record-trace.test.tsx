import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RecordTrace } from "./record-trace";

describe("invoice on the home page", () => {
  it("opens at the wrong total and continues once it is corrected", async () => {
    const user = userEvent.setup();
    render(<RecordTrace />);
    expect(screen.getByText(/€18.00 too low/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PostgreSQL" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Correct the total" }));
    expect(screen.queryByText(/too low/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PostgreSQL" })).toBeEnabled();
  });
});

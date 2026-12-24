import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DocumentDemo } from "./document-demo";

/** The demo imitates a server, so answers take a moment. */
const PATIENCE = { timeout: 4000 };

describe("document demonstration", () => {
  async function extract(
    user: ReturnType<typeof userEvent.setup>,
    name: string,
  ) {
    await user.click(screen.getByRole("radio", { name }));
    await user.click(screen.getByRole("button", { name: "Extract data" }));
    return screen.findByRole("button", { name: "Approve" }, PATIENCE);
  }

  it("blocks a wrong total until it is corrected", async () => {
    const user = userEvent.setup();
    render(<DocumentDemo />);
    const approve = await extract(user, "Incorrect total");
    expect(approve).toBeDisabled();

    const total = screen.getByLabelText("Total");
    await user.clear(total);
    await user.type(total, "653.40");
    expect(approve).toBeEnabled();
    await user.click(approve);
    expect(screen.getByText(/Registered as number 4/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Process it again" }));
    await user.click(screen.getByRole("button", { name: "Extract data" }));
    await screen.findByText(
      /RK-0564 from Rookmaker Tools is already registered/,
      {},
      PATIENCE,
    );
  });

  it("lets a visitor reject a duplicate", async () => {
    const user = userEvent.setup();
    render(<DocumentDemo />);
    expect(await extract(user, "Duplicate invoice")).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Reject" }));
    expect(
      screen.getByText("Rejected. Nothing was registered."),
    ).toBeInTheDocument();
  });
});

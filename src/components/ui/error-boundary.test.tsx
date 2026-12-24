import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./error-boundary";

describe("error boundary", () => {
  it("replaces a failing demonstration and can load it again", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    let shouldFail = true;
    function Fragile() {
      if (shouldFail) throw new Error("broken");
      return <p>Working</p>;
    }
    render(
      <ErrorBoundary subject="demonstration">
        <Fragile />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("stopped working");
    shouldFail = false;
    await userEvent.click(
      screen.getByRole("button", { name: "Load it again" }),
    );
    await waitFor(() =>
      expect(screen.getByText("Working")).toBeInTheDocument(),
    );
    consoleError.mockRestore();
  });
});

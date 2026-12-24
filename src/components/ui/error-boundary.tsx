"use client";

import { Component, type ReactNode } from "react";
import { Button } from "./button";

interface ErrorBoundaryProps {
  /** Name of the part that can fail, for example "demonstration". */
  subject: string;
  children: ReactNode;
}

/** Keeps a failing demonstration from taking the rest of the page with it. */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="grid justify-items-start gap-4 panel p-6">
        <p>
          This {this.props.subject} stopped working. The rest of the page is not
          affected.
        </p>
        <Button
          variant="secondary"
          onClick={() => this.setState({ hasError: false })}
        >
          Load it again
        </Button>
      </div>
    );
  }
}

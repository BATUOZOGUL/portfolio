import { type ReactNode, ViewTransition } from "react";

/** A template remounts on navigation, which triggers the page transition. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}

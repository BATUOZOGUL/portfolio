"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const message = {
    idle: label,
    copied: "Copied",
    failed: "Copying is blocked, select the text",
  }[state];

  return (
    <Button variant="quiet" size="small" onClick={copy}>
      <span aria-live="polite">{message}</span>
    </Button>
  );
}

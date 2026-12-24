"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type ErpCommand, runCommand } from "@/lib/erp/commands";
import { createErpState } from "@/lib/erp/data";
import type { ErpState } from "@/lib/erp/types";

const SIMULATED_DELAY_MS = 450;

export interface Feedback {
  tone: "good" | "bad";
  text: string;
}

export interface Erp {
  state: ErpState;
  isSaving: boolean;
  feedback: Feedback | null;
  isOffline: boolean;
  setIsOffline: (isOffline: boolean) => void;
  /** Resolves to true when the change was applied. */
  run: (command: ErpCommand) => Promise<boolean>;
  reset: () => void;
}

/** Holds the demo state and imitates a server that answers after a moment. */
export function useErp(): Erp {
  const [state, setState] = useState(createErpState);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const run = useCallback(
    (command: ErpCommand) => {
      if (isSaving) return Promise.resolve(false);
      setIsSaving(true);
      setFeedback(null);
      return new Promise<boolean>((resolve) => {
        timerRef.current = setTimeout(() => {
          setIsSaving(false);
          if (isOffline) {
            setFeedback({
              tone: "bad",
              text: "The server could not be reached. Nothing was changed, so you can try again.",
            });
            resolve(false);
            return;
          }
          const result = runCommand(state, command);
          if (result.ok) setState(result.state);
          setFeedback(
            result.ok
              ? { tone: "good", text: result.message }
              : { tone: "bad", text: result.error },
          );
          resolve(result.ok);
        }, SIMULATED_DELAY_MS);
      });
    },
    [isOffline, isSaving, state],
  );

  const reset = useCallback(() => {
    clearTimeout(timerRef.current);
    setState(createErpState());
    setIsSaving(false);
    setIsOffline(false);
    setFeedback({
      tone: "good",
      text: "The demo is back at its starting point",
    });
  }, []);

  return { state, isSaving, feedback, isOffline, setIsOffline, run, reset };
}

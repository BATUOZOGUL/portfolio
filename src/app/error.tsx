"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="page-width grid justify-items-start gap-5 py-32">
      <h1 className="text-4xl display">This page could not be loaded</h1>
      <p className="text-ink-soft">
        Something failed while it was being prepared. Trying again usually
        helps.
      </p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}

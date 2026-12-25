import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="page-width grid justify-items-start gap-5 py-32">
        <h1 className="text-4xl display md:text-5xl">
          This page does not exist
        </h1>
        <p className="max-w-prose text-ink-soft">
          The address may have changed or contain a typing error.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className={buttonClass("primary")}>
            Go to the homepage
          </Link>
          <Link href="/projects" className={buttonClass("secondary")}>
            See all projects
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}

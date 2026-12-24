"use client";

import { Download, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { buttonClass } from "@/components/ui/button";
import { profile } from "@/content/profile";
import { navigationLinks } from "./navigation";
import { ThemeToggle } from "./theme-toggle";
import { Mark } from "./wordmark";

function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        onClick={() => dialogRef.current?.showModal()}
        className="grid size-10 place-items-center rounded-control text-ink"
      >
        <Menu size={20} aria-hidden />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        className="drawer bg-bg text-ink"
      >
        <div className="flex h-16 items-center justify-end px-5">
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="grid size-10 place-items-center rounded-control"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobile" className="grid gap-1 px-5">
          {navigationLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              className="border-b border-line py-4 text-2xl heading"
            >
              {label}
            </Link>
          ))}
          <a
            href={profile.cvPath}
            download
            className={buttonClass("primary", "regular", "mt-6")}
          >
            <Download size={17} aria-hidden />
            Download CV
          </a>
        </nav>
      </dialog>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <div className="page-width flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[1.0625rem] font-semibold [font-stretch:112%]"
        >
          <Mark className="size-6 text-accent" />
          {profile.name}
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden lg:flex">
            {navigationLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-control px-3.5 py-2 text-[0.9375rem] text-ink-soft transition-colors hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </nav>
          <a
            href={profile.cvPath}
            download
            className={buttonClass("secondary", "small", "mx-2 max-sm:hidden")}
          >
            <Download size={15} aria-hidden />
            Download CV
          </a>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

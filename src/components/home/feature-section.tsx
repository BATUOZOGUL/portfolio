import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface FeatureSectionProps {
  id: string;
  title: string;
  /** Buttons below the text. */
  actions: ReactNode;
  /** Shown next to the text: something to try or a result. */
  figure: ReactNode;
  className?: string;
  children: ReactNode;
}

/** One project on the home page, with its text and figure side by side. */
export function FeatureSection({
  id,
  title,
  actions,
  figure,
  className,
  children,
}: FeatureSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("border-t border-line py-14 md:py-20", className)}
    >
      <div className="page-width grid items-start gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2
            id={`${id}-title`}
            className="max-w-[18ch] text-[2rem] display md:text-[2.75rem]"
          >
            {title}
          </h2>
          <div className="mt-5 grid max-w-[56ch] gap-4 text-ink-soft [&>p:first-child]:text-lg [&>p:first-child]:text-ink">
            {children}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </div>
        <div className="min-w-0">{figure}</div>
      </div>
    </section>
  );
}

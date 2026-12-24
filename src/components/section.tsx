import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps {
  id: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Section({
  id,
  title,
  intro,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("py-16 md:py-24", className)}
    >
      <div className="page-width">
        <h2
          id={`${id}-title`}
          className="max-w-[22ch] text-[2rem] display md:text-[2.75rem]"
        >
          {title}
        </h2>
        {intro ? (
          <p className="mt-4 max-w-[62ch] text-lg text-ink-soft">{intro}</p>
        ) : null}
        <div className="mt-10 md:mt-12">{children}</div>
      </div>
    </section>
  );
}

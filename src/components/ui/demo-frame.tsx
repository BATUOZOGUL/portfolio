import { FlaskConical } from "lucide-react";
import type { ReactNode } from "react";

interface DemoFrameProps {
  title: string;
  /** Says what is simulated. Every demonstration has to state this. */
  notice: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function DemoFrame({
  title,
  notice,
  actions,
  children,
}: DemoFrameProps) {
  return (
    <section
      aria-label={`${title}, simulated demonstration`}
      className="overflow-clip panel shadow-panel"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line bg-raised px-4 py-3 md:px-6">
        <div className="min-w-0">
          <p className="heading">{title}</p>
          <p className="flex items-start gap-2 text-sm text-ink-soft">
            <FlaskConical size={15} aria-hidden className="mt-0.5 shrink-0" />
            {notice}
          </p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>
      {children}
    </section>
  );
}

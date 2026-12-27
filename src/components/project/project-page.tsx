import type { Metadata } from "next";
import { Maximize2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import {
  describeKind,
  getNextProject,
  getProject,
  type ProjectSlug,
} from "@/content/projects";

export function projectMetadata(slug: ProjectSlug): Metadata {
  const { title, summary } = getProject(slug);
  return {
    title,
    description: summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { title, description: summary, url: `/projects/${slug}` },
  };
}

interface ProjectPageProps {
  slug: ProjectSlug;
  /** Label of the button that opens the demonstration on its own page. */
  demoLabel: string;
  children: ReactNode;
}

export function ProjectPage({ slug, demoLabel, children }: ProjectPageProps) {
  const project = getProject(slug);
  const next = getNextProject(slug);
  const facts = [
    { term: "Role", detail: project.role },
    { term: "Organisation", detail: project.organisation },
    { term: "Period", detail: project.period },
    { term: "Type", detail: describeKind(project) },
  ].filter(({ detail }) => detail !== null);
  const brief = [
    { term: "Problem", detail: project.brief.problem },
    { term: "Key decision", detail: project.brief.decision },
    { term: "Result", detail: project.brief.result },
    { term: "Limit", detail: project.brief.limit },
  ];

  return (
    <article>
      <header className="page-width pt-10 pb-14 md:pt-14 md:pb-16">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
          <Link href="/projects" className="text-link">
            All projects
          </Link>
        </nav>
        <h1 className="mt-6 max-w-[17ch] text-4xl display md:text-6xl">
          {project.title}
        </h1>
        <p className="mt-6 max-w-[56ch] text-xl text-ink-soft">
          {project.summary}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/demo/${slug}`} className={buttonClass()}>
            {demoLabel}
          </Link>
          {project.repository ? (
            <a href={project.repository} className={buttonClass("secondary")}>
              Code on GitHub
            </a>
          ) : null}
          {project.decisions ? (
            <a href={project.decisions} className={buttonClass("quiet")}>
              Decisions and what they cost
            </a>
          ) : null}
        </div>
        <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {brief.map(({ term, detail }) => (
            <div key={term}>
              <dt className="heading text-accent">{term}</dt>
              <dd className="mt-1.5 max-w-[44ch]">{detail}</dd>
            </div>
          ))}
        </dl>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 lg:grid-cols-4">
          {facts.map(({ term, detail }) => (
            <div key={term}>
              <dt className="text-sm text-ink-soft">{term}</dt>
              <dd className="mt-0.5">{detail}</dd>
            </div>
          ))}
          <div className="col-span-2 lg:col-span-4">
            <dt className="text-sm text-ink-soft">Technologies and topics</dt>
            <dd className="mt-0.5">{project.technologies.join(", ")}</dd>
          </div>
        </dl>
      </header>

      {children}

      <nav aria-label="Next project" className="border-t border-line bg-raised">
        <Link
          href={`/projects/${next.slug}`}
          className="group page-width block py-14"
        >
          <span className="text-ink-soft">Next project</span>
          <span className="mt-2 block text-3xl display transition-colors group-hover:text-accent md:text-4xl">
            {next.title}
          </span>
        </Link>
      </nav>
    </article>
  );
}

/** A heading on the left with the text next to it. */
export function Chapter({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="page-width">
      <div className="grid gap-x-16 gap-y-5 border-t border-line py-12 lg:grid-cols-[4fr_7fr]">
        <h2 className="text-2xl heading">{title}</h2>
        <div className="grid max-w-[68ch] gap-5 text-[1.0625rem] text-ink-soft [&_strong]:font-medium [&_strong]:text-ink">
          {children}
        </div>
      </div>
    </section>
  );
}

/** Full-width area for diagrams and demonstrations. */
export function Showcase({
  demo,
  title,
  intro,
  children,
}: {
  /** Set this when the area holds the demonstration of a project. */
  demo?: ProjectSlug;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <section
      id={demo ? "demo" : undefined}
      className="showcase border-y border-line bg-raised py-14 md:py-20"
    >
      <div className="page-width">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h2 className="text-3xl display md:text-4xl">{title}</h2>
            <p className="mt-3 max-w-[66ch] text-lg text-ink-soft">{intro}</p>
          </div>
          {demo ? (
            <Link
              href={`/demo/${demo}`}
              className={buttonClass("secondary", "small")}
            >
              <Maximize2 size={15} aria-hidden />
              Open full screen
            </Link>
          ) : null}
        </div>
        <div className="mt-9">{children}</div>
      </div>
    </section>
  );
}

export function PointList({
  points,
}: {
  points: { title: string; text: string }[];
}) {
  return (
    <dl className="grid gap-5">
      {points.map(({ title, text }) => (
        <div key={title}>
          <dt className="font-medium text-ink">{title}</dt>
          <dd className="mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

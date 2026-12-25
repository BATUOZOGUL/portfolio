import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Batu Ozogul from work, an internship, university and this portfolio, each with an interactive demonstration.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="page-width py-14 md:py-20">
      <h1 className="text-4xl display md:text-6xl">Projects</h1>
      <p className="mt-5 max-w-[58ch] text-xl text-ink-soft">
        Eight projects from work, an internship, university and this portfolio.
        Open a demo to use it, or select a project to read how it works.
      </p>
      <ul className="mt-12 border-b border-line">
        {projects.map((project) => (
          <li
            key={project.slug}
            className="group relative grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[1.2fr_1fr_8.5rem_auto]"
          >
            <h2 className="text-2xl heading">
              <Link
                href={`/projects/${project.slug}`}
                className="transition-colors group-hover:text-accent after:absolute after:inset-0"
              >
                {project.title}
              </Link>
            </h2>
            <p className="text-ink-soft">{project.summary}</p>
            <p className="text-ink-soft">
              {project.kind}
              <span className="block text-sm">{project.organisation}</span>
            </p>
            {/* Lies above the link that covers the whole row. */}
            <Link
              href={`/demo/${project.slug}`}
              aria-label={`Open the demo of ${project.title}`}
              className={buttonClass(
                "secondary",
                "small",
                "relative z-10 self-start justify-self-start md:justify-self-end",
              )}
            >
              Open demo
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

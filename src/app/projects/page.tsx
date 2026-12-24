import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Professional, internship and academic projects by Batu Ozogul, each with an interactive demonstration.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="page-width py-14 md:py-20">
      <h1 className="text-4xl display md:text-6xl">Projects</h1>
      <p className="mt-5 max-w-[58ch] text-xl text-ink-soft">
        Seven projects from work, an internship and university. Each page has
        something you can operate yourself.
      </p>
      <ul className="mt-12 border-b border-line">
        {projects.map((project) => (
          <li
            key={project.slug}
            className="group relative grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[1.2fr_1fr_10rem]"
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
            <p className="text-ink-soft md:text-right">
              {project.kind}
              <span className="block text-sm">{project.organisation}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

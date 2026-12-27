import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { getProject, type ProjectSlug } from "@/content/projects";

/** The projects that have no section of their own on the home page. */
const SLUGS: ProjectSlug[] = [
  "document-intelligence",
  "financial-reconciliation",
  "scania-machine-learning",
  "mobility-data-analysis",
  "graph-colouring",
  "breast-cancer-classification",
];

export function MoreProjects() {
  return (
    <>
      <ul className="border-b border-line">
        {SLUGS.map(getProject).map((project) => (
          <li
            key={project.slug}
            className="group relative grid gap-x-10 gap-y-1 border-t border-line py-4 md:grid-cols-[5fr_7fr_11rem] md:items-baseline"
          >
            <h3 className="text-lg heading">
              <Link
                href={`/projects/${project.slug}`}
                className="transition-colors group-hover:text-accent after:absolute after:inset-0"
              >
                {project.title}
              </Link>
            </h3>
            <p className="text-ink-soft">{project.summary}</p>
            <p className="text-sm text-ink-soft md:text-right">
              {project.organisation}
            </p>
          </li>
        ))}
      </ul>
      <Link
        href="/projects"
        className={buttonClass("secondary", "regular", "mt-8")}
      >
        All projects and demos
      </Link>
    </>
  );
}

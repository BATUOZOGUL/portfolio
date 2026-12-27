import Link from "next/link";
import { skillSettings } from "@/content/skills";

export function Skills() {
  return (
    <dl className="border-b border-line">
      {skillSettings.map(({ setting, skills, project }) => (
        <div
          key={setting}
          className="grid gap-x-8 gap-y-1 border-t border-line py-4 sm:grid-cols-[11rem_1fr]"
        >
          <dt className="font-medium">
            <Link href={`/projects/${project}`} className="text-link">
              {setting}
            </Link>
          </dt>
          <dd className="text-ink-soft">{skills.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import {
  SKILL_CONTEXTS,
  type SkillContext,
  skillGroups,
} from "@/content/skills";
import { cn } from "@/lib/cn";

type Filter = SkillContext | "All";

const FILTERS = (["All", ...SKILL_CONTEXTS] as const).map((value) => ({
  value,
  label: value,
}));

export function SkillsTable() {
  const [filter, setFilter] = useState<Filter>("All");

  return (
    <div>
      <Segmented
        label="Where I used it"
        options={FILTERS}
        value={filter}
        onChange={setFilter}
      />
      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {skillGroups.map((group) => (
          <section key={group.name}>
            <h3 className="text-lg heading">{group.name}</h3>
            <ul className="mt-3 border-t border-line">
              {group.skills.map((skill) => {
                const isDimmed = filter !== "All" && skill.context !== filter;
                return (
                  <li
                    key={skill.name}
                    className={cn(
                      "grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-line py-2.5 transition-opacity duration-200 sm:grid-cols-[11.5rem_1fr_auto]",
                      isDimmed && "opacity-35",
                    )}
                  >
                    <span className="font-medium">{skill.name}</span>
                    <span className="text-[0.9375rem] text-ink-soft max-sm:order-last max-sm:col-span-2">
                      {skill.project ? (
                        <Link
                          href={`/projects/${skill.project}`}
                          className="text-link hover:text-ink"
                        >
                          {skill.usedIn}
                        </Link>
                      ) : (
                        skill.usedIn
                      )}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {skill.context}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

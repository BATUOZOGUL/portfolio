import type { ProjectSlug } from "./projects";

/** Skills are listed by where they were used. No proficiency scores. */
export interface SkillSetting {
  setting: string;
  skills: string[];
  /** The project page that shows the use. */
  project: ProjectSlug;
}

export const skillSettings: SkillSetting[] = [
  {
    setting: "At ARN Motors",
    project: "dealership-erp",
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "HTML and CSS",
      "PostgreSQL",
      "Supabase",
      "REST APIs",
      "Azure Document Intelligence",
      "n8n",
      "AWS",
      "database design",
      "requirements analysis with staff",
    ],
  },
  {
    setting: "In my own projects",
    project: "payout-ledger",
    skills: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "TypeScript",
      "React",
      "property-based testing",
      "forecasting and simulation",
    ],
  },
  {
    setting: "During internships",
    project: "mobility-data-analysis",
    skills: ["Data analysis", "data visualisation", "C#"],
  },
  {
    setting: "At university",
    project: "scania-machine-learning",
    skills: ["Machine learning", "Python", "R", "MATLAB", "Java", "Prolog"],
  },
];

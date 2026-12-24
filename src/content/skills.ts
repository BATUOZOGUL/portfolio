export const SKILL_CONTEXTS = [
  "Professional",
  "Internship",
  "Academic",
] as const;
export type SkillContext = (typeof SKILL_CONTEXTS)[number];

export interface Skill {
  name: string;
  context: SkillContext;
  /** Where the technology was used. No proficiency scores. */
  usedIn: string;
  /** Slug of a project page that shows the usage. */
  project?: string;
}

export interface SkillGroup {
  name: string;
  skills: Skill[];
}

const ERP = { context: "Professional", project: "dealership-erp" } as const;
const DOCUMENTS = {
  context: "Professional",
  project: "document-intelligence",
} as const;

export const skillGroups: SkillGroup[] = [
  {
    name: "Frontend development",
    skills: [
      { name: "React", ...ERP, usedIn: "ERP user interfaces" },
      { name: "Next.js", ...ERP, usedIn: "ERP application" },
      { name: "TypeScript", ...ERP, usedIn: "ERP frontend and backend" },
      { name: "HTML and CSS", ...ERP, usedIn: "ERP user interfaces" },
    ],
  },
  {
    name: "Backend and data",
    skills: [
      { name: "PostgreSQL", ...ERP, usedIn: "ERP data storage" },
      { name: "Supabase", ...ERP, usedIn: "ERP data platform" },
      {
        name: "REST APIs",
        ...ERP,
        usedIn: "Integrations with external systems",
      },
      {
        name: "Relational database design",
        ...ERP,
        usedIn: "Relationships between ERP modules",
      },
    ],
  },
  {
    name: "AI, automation and cloud",
    skills: [
      {
        name: "Azure Document Intelligence",
        ...DOCUMENTS,
        usedIn: "Extracting data from business documents",
      },
      { name: "n8n", ...DOCUMENTS, usedIn: "Workflow automation" },
      { name: "AWS", ...ERP, usedIn: "Cloud services" },
      {
        name: "Machine learning",
        context: "Academic",
        usedIn: "Bachelor’s thesis and coursework",
        project: "scania-machine-learning",
      },
    ],
  },
  {
    name: "Programming languages",
    skills: [
      { name: "Python", context: "Academic", usedIn: "University coursework" },
      {
        name: "R, MATLAB",
        context: "Academic",
        usedIn: "University coursework",
      },
      {
        name: "Java, Prolog",
        context: "Academic",
        usedIn: "University coursework",
      },
      {
        name: "C#",
        context: "Internship",
        usedIn: "Chip-scanner development at DEKA",
      },
    ],
  },
  {
    name: "Working methods",
    skills: [
      {
        name: "Requirements analysis",
        ...ERP,
        usedIn: "Conversations with dealership staff",
      },
      {
        name: "Software system design",
        ...ERP,
        usedIn: "Structure of the ERP modules",
      },
      { name: "Data visualisation", ...ERP, usedIn: "Operational reporting" },
      {
        name: "Cross-functional collaboration",
        context: "Internship",
        usedIn: "EU project teams at Sustainably.io",
        project: "mobility-data-analysis",
      },
    ],
  },
];

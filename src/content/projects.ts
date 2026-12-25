export interface Project {
  slug: string;
  title: string;
  /** One sentence for lists and page descriptions. */
  summary: string;
  kind: "Professional" | "Internship" | "Academic" | "Portfolio";
  /** Null for work that was made for this portfolio. */
  organisation: string | null;
  period: string | null;
  role: string | null;
  technologies: string[];
  /** Public source code. */
  repository?: string;
}

/** Order of the "next project" links at the bottom of each project page. */
export const projects = [
  {
    slug: "dealership-erp",
    title: "Integrated Dealership Management System",
    summary:
      "One business system for motorcycle inventory, accounting records, workshop spare parts and reporting.",
    kind: "Professional",
    organisation: "ARN Motors",
    period: "June 2026 – Present",
    role: "ERP Developer",
    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Supabase",
      "REST APIs",
      "Azure Document Intelligence",
      "AWS",
      "n8n",
    ],
  },
  {
    slug: "document-intelligence",
    title: "AI-Assisted Document Processing",
    summary:
      "A workflow that reads business documents, checks every figure and asks a person when it is unsure.",
    kind: "Professional",
    organisation: "ARN Motors",
    period: null,
    role: "ERP Developer",
    technologies: [
      "Azure Document Intelligence",
      "n8n",
      "REST APIs",
      "PostgreSQL",
      "TypeScript",
    ],
  },
  {
    slug: "financial-reconciliation",
    title: "Financial Transaction Reconciliation",
    summary:
      "Matching bank payments to invoices, with the reasoning behind every suggestion on display.",
    kind: "Professional",
    organisation: "ARN Motors",
    period: null,
    role: "ERP Developer",
    technologies: ["TypeScript", "PostgreSQL"],
  },
  {
    slug: "payout-ledger",
    title: "Payout Ledger",
    summary:
      "Matches bank and card payments to invoices, and keeps the books right when requests repeat, collide or stop halfway.",
    kind: "Portfolio",
    organisation: null,
    period: "December 2026",
    role: null,
    technologies: [
      "Python",
      "PostgreSQL",
      "FastAPI",
      "React",
      "TypeScript",
      "Double-entry bookkeeping",
      "Property-based testing",
    ],
    repository: "https://github.com/BATUOZOGUL/payout-ledger",
  },
  {
    slug: "parts-planner",
    title: "Parts Demand Planner",
    summary:
      "Forecasts what a workshop will use, weighs the chance of running out and proposes what to order.",
    kind: "Portfolio",
    organisation: null,
    period: "December 2026",
    role: null,
    technologies: [
      "TypeScript",
      "React",
      "Demand forecasting",
      "Monte Carlo simulation",
      "Inventory planning",
    ],
  },
  {
    slug: "scania-machine-learning",
    title: "Learning Using Privileged Information",
    summary:
      "Can information that only exists during training make a model better afterwards? My Bachelor’s thesis.",
    kind: "Academic",
    organisation: "Maastricht University",
    period: null,
    role: "Bachelor’s thesis",
    technologies: ["Machine learning", "Python", "scikit-learn"],
    repository: "https://github.com/BATUOZOGUL/privileged-information",
  },
  {
    slug: "mobility-data-analysis",
    title: "Mobility Data Analysis",
    summary:
      "Driving data, fuel consumption and CO₂ emissions, examined with reference to WLTP criteria.",
    kind: "Internship",
    organisation: "Sustainably.io",
    period: "January 2026 – May 2026",
    role: "Data Science & EU Projects Intern",
    technologies: ["Data analysis", "Data visualisation"],
  },
  {
    slug: "graph-colouring",
    title: "Graph Colouring",
    summary:
      "Algorithms that give neighbouring nodes different colours, and a graph you can colour yourself.",
    kind: "Academic",
    organisation: "Maastricht University",
    period: null,
    role: null,
    technologies: ["Graph theory", "Algorithms"],
  },
  {
    slug: "breast-cancer-classification",
    title: "Breast Cancer Detection",
    summary:
      "Classification models for an academic project, and why the decision threshold matters.",
    kind: "Academic",
    organisation: "Maastricht University",
    period: null,
    role: null,
    technologies: ["Machine learning", "Classification"],
  },
] as const satisfies Project[];

export type ProjectSlug = (typeof projects)[number]["slug"];

export function getProject(slug: ProjectSlug): Project {
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
}

/** For example "Academic project" or "Made for this portfolio". */
export function describeKind({ kind }: Project): string {
  return kind === "Portfolio" ? "Made for this portfolio" : `${kind} project`;
}

export function getNextProject(slug: ProjectSlug): Project {
  const index = projects.findIndex((candidate) => candidate.slug === slug);
  return projects[(index + 1) % projects.length];
}

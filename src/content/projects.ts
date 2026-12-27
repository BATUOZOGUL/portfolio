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
  /** The document that explains the design choices. */
  decisions?: string;
  /** Four short answers at the top of the project page. */
  brief: { problem: string; decision: string; result: string; limit: string };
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
    brief: {
      problem:
        "Stock, invoices, workshop and parts depend on each other. In separate tools, the same fact is entered several times.",
      decision:
        "In the miniature, one function makes every change. A sale updates stock and accounts together or not at all.",
      result:
        "A miniature ERP you can operate. A sale, a repair or a payment shows up in every module it touches.",
      limit:
        "The system at ARN Motors is confidential. Everything you can open here is rebuilt with invented data.",
    },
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
    brief: {
      problem:
        "Typing invoices over takes time, and a wrong amount can stay hidden until a payment does not match.",
      decision:
        "What the model reads is only a proposal. Plain rules check the arithmetic, and a person approves.",
      result:
        "Six invented documents to review, from a swapped digit to a copy that was sent before.",
      limit:
        "The demo calls no AI service. Its readings are preset, while the checks are working code.",
    },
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
    brief: {
      problem:
        "One payment can cover part of an invoice, or three invoices minus a credit note.",
      decision:
        "Every suggestion shows its evidence. If two documents fit equally well, a person chooses.",
      result: "Ten payments to work through, each with a different question.",
      limit:
        "A separate implementation with invented data. It is not the code used at ARN Motors.",
    },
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
    decisions:
      "https://github.com/BATUOZOGUL/payout-ledger/blob/main/docs/decisions.md",
    brief: {
      problem:
        "A payment tool can pass its tests and still go wrong when two people act at once or the program stops halfway.",
      decision:
        "The rules about money live in the database, so a mistake in the program cannot break them.",
      result:
        "640 rounds with accidents on purpose. The usual way ended wrong in 622, the ledger in none.",
      limit:
        "It covers these four accidents and no others. It has never handled real money.",
    },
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
    brief: {
      problem:
        "Too few parts sends a customer home. Too many leaves money on a shelf.",
      decision:
        "Follow the shelf week by week in 2,000 simulated futures, instead of comparing totals.",
      result:
        "It shows what an order can solve and when an earlier delivery is needed. My first version missed that.",
      limit:
        "The demand is generated, so it says nothing about savings in a real workshop.",
    },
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
    brief: {
      problem:
        "While training, you often know more than you will know when the model is used.",
      decision:
        "The same steps for two very different sources: truck sensors and matches of a game.",
      result:
        "For the trucks, average precision rose from 0.607 to 0.639. For the game it made no real difference.",
      limit:
        "One split of the data and one random seed. Small differences can be chance.",
    },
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
    brief: {
      problem:
        "Fuel use only means something next to a reference that fits the same kind of driving.",
      decision: "Averages are weighted by distance, and so is the reference.",
      result:
        "A dashboard with 180 trips in which every figure follows the filter.",
      limit:
        "The trips are generated. They say nothing about the findings of the internship project.",
    },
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
    brief: {
      problem:
        "Give connected nodes different colours, with as few colours as possible.",
      decision:
        "Continue with the node that already sees the most colours, instead of using a fixed order.",
      result:
        "On one of the example graphs a fixed order needs three colours. This method needs two.",
      limit:
        "It is quick and often good, but it does not promise the smallest number.",
    },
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
    brief: {
      problem:
        "A model returns a score. Someone has to decide from which score a case is flagged.",
      decision:
        "Show both kinds of mistakes for every threshold, instead of one accuracy figure.",
      result:
        "A demonstration in which you move the line and see who pays for it.",
      limit:
        "The scores are invented. I do not publish figures of the original project.",
    },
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

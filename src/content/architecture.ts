import type {
  DiagramEdge,
  DiagramNode,
} from "@/components/diagrams/node-diagram";

interface ArchitectureNode extends DiagramNode {
  responsibility: string;
  /** What would go wrong, or be harder, without this component. */
  reason: string;
}

/** Positions are percentages: x and y on wide screens, mobileX and mobileY on phones. */
export const architectureNodes: ArchitectureNode[] = [
  {
    id: "frontend",
    label: "Frontend",
    caption: "React interfaces",
    x: 12,
    y: 30,
    mobileX: 27,
    mobileY: 7,
    responsibility:
      "Shows staff the records they need and collects their input. It checks input early to be helpful, but never has the final say.",
    reason:
      "People in the showroom, office and workshop look at the same data in different ways.",
  },
  {
    id: "auth",
    label: "Authentication",
    caption: "Who are you?",
    x: 12,
    y: 76,
    mobileX: 73,
    mobileY: 7,
    responsibility:
      "Establishes who is signed in and which role they have, before any request reaches business data.",
    reason:
      "Financial records and stock changes need a known person behind them.",
  },
  {
    id: "app",
    label: "Next.js application",
    caption: "Pages and server code",
    x: 37,
    y: 30,
    mobileX: 27,
    mobileY: 28,
    responsibility:
      "Renders pages on the server, keeps secrets away from the browser and passes work on to the backend services.",
    reason:
      "One typed codebase for interface and server code means a changed field is noticed on both sides.",
  },
  {
    id: "services",
    label: "Backend services",
    caption: "Business rules",
    x: 37,
    y: 76,
    mobileX: 73,
    mobileY: 28,
    responsibility:
      "Holds the rules: a sale creates an invoice, a completed job uses parts, a payment settles a document.",
    reason:
      "Rules in one place cannot contradict each other between two screens.",
  },
  {
    id: "api",
    label: "REST APIs",
    caption: "Contracts between systems",
    x: 62,
    y: 53,
    mobileX: 27,
    mobileY: 49,
    responsibility:
      "Defines what other systems may ask and send, and translates their formats to the ones used internally.",
    reason:
      "External systems change on their own schedule. A clear boundary keeps those changes in one place.",
  },
  {
    id: "database",
    label: "PostgreSQL",
    caption: "The source of truth",
    x: 62,
    y: 13,
    mobileX: 27,
    mobileY: 70,
    responsibility:
      "Stores related records and enforces what must always hold through keys, constraints and transactions.",
    reason:
      "A constraint in the database protects the data from every path that writes to it.",
  },
  {
    id: "supabase",
    label: "Supabase",
    caption: "Managed data platform",
    x: 87,
    y: 13,
    mobileX: 73,
    mobileY: 70,
    responsibility:
      "Provides managed PostgreSQL together with sign-in, file storage and access policies per row.",
    reason:
      "A small team can spend its time on the business problem instead of on running servers.",
  },
  {
    id: "documents",
    label: "Document intelligence",
    caption: "Reads invoices",
    x: 87,
    y: 40,
    mobileX: 27,
    mobileY: 91,
    responsibility:
      "Turns scanned or digital documents into fields with a confidence value for each of them.",
    reason:
      "Its output is a proposal. Validation and people decide what is stored.",
  },
  {
    id: "automation",
    label: "Automation workflows",
    caption: "n8n",
    x: 87,
    y: 66,
    mobileX: 73,
    mobileY: 91,
    responsibility:
      "Connects steps that run without a person: a document arrives, is read, checked and put in a queue.",
    reason:
      "A visible workflow is easier to follow and repair than a hidden script.",
  },
  {
    id: "cloud",
    label: "Cloud infrastructure",
    caption: "AWS",
    x: 62,
    y: 88,
    mobileX: 73,
    mobileY: 49,
    responsibility:
      "Runs services and stores files outside the dealership’s own computers.",
    reason:
      "Capacity and backups should not depend on one machine in an office.",
  },
];

export const architectureEdges: DiagramEdge[] = [
  { from: "frontend", to: "app" },
  { from: "frontend", to: "auth" },
  { from: "auth", to: "services" },
  { from: "app", to: "services" },
  { from: "app", to: "database" },
  { from: "services", to: "api" },
  { from: "services", to: "cloud" },
  { from: "api", to: "database" },
  { from: "database", to: "supabase" },
  { from: "api", to: "documents" },
  { from: "api", to: "automation" },
];

export const architectureConcepts: {
  name: string;
  explanation: string;
  nodeIds: string[];
}[] = [
  {
    name: "Data validation",
    nodeIds: ["frontend", "services", "database"],
    explanation:
      "Input is checked three times for different reasons: in the form to help the user, in the service to apply business rules, and in the database as the last guarantee.",
  },
  {
    name: "Relational data modelling",
    nodeIds: ["database", "supabase"],
    explanation:
      "A motorcycle, its invoice and its payment are separate records with keys between them. Each fact is stored once, so there is nothing to keep in sync.",
  },
  {
    name: "Duplicate prevention",
    nodeIds: ["services", "database", "documents"],
    explanation:
      "The same invoice can arrive by email and on paper. Supplier and document number together form a unique key, so the second copy is refused rather than paid.",
  },
  {
    name: "Error handling",
    nodeIds: ["frontend", "services", "api", "automation"],
    explanation:
      "External services fail now and then. A failed step is retried when that is safe, and otherwise ends up in a queue with a readable reason. It is never dropped silently.",
  },
  {
    name: "Access control",
    nodeIds: ["auth", "services", "supabase"],
    explanation:
      "Permissions are checked on the server and close to the data. Hiding a button in the interface is a convenience, not protection.",
  },
  {
    name: "Auditability",
    nodeIds: ["services", "database"],
    explanation:
      "Stock is a list of movements instead of a number that gets overwritten. You can always see who changed what, when and because of which document.",
  },
  {
    name: "API integration",
    nodeIds: ["api", "documents", "automation"],
    explanation:
      "Every external system gets its own adapter that translates to internal types. When a provider changes a field name, one file changes.",
  },
  {
    name: "Workflow automation",
    nodeIds: ["automation", "documents", "api"],
    explanation:
      "Routine steps run by themselves. The workflow stops for a person when a rule fails or a value is uncertain.",
  },
  {
    name: "Scalability",
    nodeIds: ["app", "cloud", "supabase"],
    explanation:
      "Slow work such as reading documents runs in the background, so a busy morning of invoices does not slow down the showroom.",
  },
  {
    name: "Maintainability",
    nodeIds: ["app", "services", "api"],
    explanation:
      "Business rules are plain functions with tests, separate from screens and storage. The demonstrations on this site are built in the same way.",
  },
];

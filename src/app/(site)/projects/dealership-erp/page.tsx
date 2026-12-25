import { ArchitectureExplorer } from "@/components/diagrams/architecture-explorer";
import { DatabaseExplorer } from "@/components/diagrams/database-explorer";
import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("dealership-erp");

const SCOPE = [
  {
    title: "My work at ARN Motors",
    points: [
      "Modules for inventory, accounting records and spare parts",
      "User interfaces and backend functionality",
      "Relational database structure",
      "Integrations through APIs",
      "Analysis of stock and service data",
    ],
  },
  {
    title: "Rebuilt for this portfolio",
    points: [
      "The miniature ERP on this page",
      "All motorcycles, companies and amounts",
      "The conceptual diagrams",
      "The source code you can read",
    ],
  },
  {
    title: "Ideas for later",
    points: [
      "Reorder suggestions based on past use of parts",
      "Workshop planning on a phone or tablet",
      "Warnings for motorcycles that stay in stock for long",
    ],
  },
];

export default function DealershipErpPage() {
  return (
    <ProjectPage slug="dealership-erp" demoLabel="Try the miniature ERP">
      <Chapter title="The business problem">
        <p>
          A motorcycle dealership runs several processes that depend on each
          other: vehicle inventory, supplier invoices, payments, workshop jobs
          and spare parts. A single motorcycle is a stock item, a line in the
          accounts and a job in the workshop, often in the same week.
        </p>
        <p>
          When each process lives in its own system, keeping information
          accurate and easy to find becomes harder with every sale.{" "}
          <strong>
            The goal is one integrated system in which each fact is entered
            once.
          </strong>
        </p>
      </Chapter>

      <Chapter title="What I do">
        <PointList
          points={[
            {
              title: "Understand the work",
              text: "I talk directly with dealership staff, identify where time is lost and translate that into requirements.",
            },
            {
              title: "Design the structure",
              text: "I design how the ERP modules relate to each other and how they share data as the system evolves.",
            },
            {
              title: "Build it",
              text: "I develop the interfaces and backend functionality, structure the relational database and integrate external systems through APIs.",
            },
            {
              title: "Improve the flow of information",
              text: "I improve document processing, support financial reconciliation, analyse stock and service data, and explore where AI-assisted automation helps.",
            },
          ]}
        />
      </Chapter>

      <Showcase
        demo="dealership-erp"
        title="A miniature you can operate"
        intro="The modules share one state. Sell a motorcycle and an invoice appears in Finance. Complete the tyre job in the workshop and see why it is refused."
      >
        <LazyDemo slug="dealership-erp" />
      </Showcase>

      <Chapter title="Technical challenges">
        <PointList
          points={[
            {
              title: "Changes that cross modules",
              text: "Selling a motorcycle changes both stock and accounts. If only one of the two is saved, the system contradicts itself, so such changes have to succeed or fail as a whole.",
            },
            {
              title: "Information from outside",
              text: "Invoices and bank data come from other parties in formats nobody here controls. They have to be translated and checked at the border of the system.",
            },
            {
              title: "Software for different people",
              text: "Someone at the counter, in the office and in the workshop need the same records with a different focus.",
            },
          ]}
        />
      </Chapter>

      <Showcase
        title="System architecture"
        intro="A conceptual view of the components in a system like this. The exact production setup is confidential and not shown."
      >
        <ArchitectureExplorer />
      </Showcase>

      <div className="h-14 md:h-20" />

      <section className="page-width pb-14 md:pb-20">
        <h2 className="text-3xl display md:text-4xl">Database relationships</h2>
        <p className="mt-3 max-w-[66ch] text-lg text-ink-soft">
          A simplified model written for this page. Select a table to see its
          key columns and the tables it is connected to.
        </p>
        <div className="mt-9">
          <DatabaseExplorer />
        </div>
      </section>

      <Chapter title="Engineering decisions in the demo">
        <p>
          These choices belong to the miniature on this page, where you can
          check them in the source code.
        </p>
        <PointList
          points={[
            {
              title: "Amounts are whole cents",
              text: "Floating-point euros produce rounding errors, and an invoice that is one cent off does not match its payment.",
            },
            {
              title: "Status is calculated, not stored",
              text: "Whether an invoice is paid follows from its payments. A separate “paid” flag could disagree with them.",
            },
            {
              title: "Stock is a list of movements",
              text: "Every quantity is the sum of deliveries and used parts. That costs a calculation and gives an explanation for every number.",
            },
            {
              title: "One function changes the data",
              text: "Each action goes through a single pure function that returns a new state or a reason for refusing. That makes the rules easy to test without a screen.",
            },
            {
              title: "Failure is part of the design",
              text: "Switch on “Simulate a lost connection” and save something. The record stays as it was, and the message says so.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="What I am learning">
        <p>
          The first version of a requirement is rarely the real one. Sitting
          next to the person who does the work explains more than a
          specification, and a small working screen starts a better conversation
          than a long document.
        </p>
        <p>
          The hard part of an integrated system is seldom a single screen. It is
          agreeing what a word like “sold” or “paid” means in every module.
        </p>
      </Chapter>

      <section className="page-width">
        <div className="border-t border-line py-12">
          <h2 className="text-2xl heading">
            What is real, rebuilt and planned
          </h2>
          <div className="mt-7 grid gap-10 md:grid-cols-3">
            {SCOPE.map(({ title, points }) => (
              <div key={title}>
                <h3 className="heading">{title}</h3>
                <ul className="mt-3 grid gap-2 text-ink-soft">
                  {points.map((point) => (
                    <li key={point} className="border-t border-line pt-2">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ProjectPage>
  );
}

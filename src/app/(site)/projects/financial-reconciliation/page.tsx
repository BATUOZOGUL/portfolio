import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("financial-reconciliation");

export default function FinancialReconciliationPage() {
  return (
    <ProjectPage
      slug="financial-reconciliation"
      demoLabel="Work through the queue"
    >
      <Chapter title="The problem">
        <p>
          The bank says that money moved. The accounts say which documents are
          open. Reconciliation connects the two, and in the simplest case one
          payment equals one invoice.
        </p>
        <p>
          Daily practice is less tidy: a customer pays in parts, a supplier is
          paid for three invoices at once, a credit note is deducted, or a
          payment provider transfers a day of sales minus its fee.
        </p>
      </Chapter>

      <Chapter title="My part">
        <p>
          Supporting financial reconciliation is one of the workflows I work on
          as ERP Developer at ARN Motors. The demonstration below is a separate
          implementation written for this portfolio. It shows how I think about
          the problem and contains no company data or company code.
        </p>
      </Chapter>

      <Showcase
        demo="financial-reconciliation"
        title="Ten payments, ten different questions"
        intro="Each bank line shows a different situation. Accept or reject a suggestion, choose other documents, or split a payment by hand."
      >
        <LazyDemo slug="financial-reconciliation" />
      </Showcase>

      <Chapter title="How a suggestion is made">
        <PointList
          points={[
            {
              title: "Compare",
              text: "Every payment is compared with every open document on four points: amount, invoice reference, name and date.",
            },
            {
              title: "Combine",
              text: "If the payment names a company, sets of two or three of its documents are tried as well, including credit notes.",
            },
            {
              title: "Explain",
              text: "A suggestion always shows its evidence. “Strong” means that the amount and a reference agree. There is no unexplained score.",
            },
            {
              title: "Stop when unsure",
              text: "If two documents fit equally well, the software says so and leaves the choice to a person.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Engineering considerations">
        <PointList
          points={[
            {
              title: "Whole cents",
              text: "All amounts are integers. A match on “equal” only means something if the numbers are exact.",
            },
            {
              title: "Allocations instead of links",
              text: "A payment is divided into allocations with their own amounts. Partial, combined and split payments then all work in the same way.",
            },
            {
              title: "A limit on combinations",
              text: "The number of possible sets grows quickly. Limiting the search to one company and three documents keeps it fast and avoids sums that match by accident.",
            },
            {
              title: "Undo leaves a trace",
              text: "A decision can be reversed, but both the decision and its reversal stay in the log.",
            },
          ]}
        />
      </Chapter>
    </ProjectPage>
  );
}

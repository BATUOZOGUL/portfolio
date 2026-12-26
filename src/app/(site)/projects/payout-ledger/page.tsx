import { LabTable } from "@/components/project/lab-table";
import { LAB_SETUP } from "@/content/lab";
import { formatDate } from "@/lib/dates";
import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("payout-ledger");

export default function PayoutLedgerPage() {
  return (
    <ProjectPage slug="payout-ledger" demoLabel="Cause the collision yourself">
      <Chapter title="The question">
        <p>
          One customer pays €120 by card and another pays €80. One of them gets
          €20 back, the card provider keeps €3, and a single transfer of €177
          arrives at the bank.{" "}
          <strong>Which invoices are paid, and where did the rest go?</strong>
        </p>
        <p>
          The sum is easy. It gets hard when the same file is uploaded twice,
          two people work on one payment, or the program stops halfway. This
          project is about those moments. It was made for this portfolio with
          invented data and is not part of the system at ARN Motors.
        </p>
      </Chapter>

      <Showcase
        demo="payout-ledger"
        title="Make it go wrong"
        intro="Sam and Noor use the same payment for two different invoices. Decide who takes the next step, or pull the plug halfway."
      >
        <LazyDemo slug="payout-ledger" />
      </Showcase>

      <Chapter title="Measured in the real program">
        <p>
          The demonstration above is a model. The real program runs on
          PostgreSQL, and a test program causes these accidents on purpose, many
          times. The usual way looks first and then writes.
        </p>
        <div className="text-ink">
          <LabTable />
        </div>
        <p>
          In {LAB_SETUP.rounds} rounds the ledger never ended with wrong books.
          That covers these four accidents and no others. After a kill it sent 4
          events a second time. That is by design: each event has a fixed
          number, and a receiver has to ignore a number it already knows.
        </p>
        <p>
          In the first two rows, both requests start at exactly the same moment.
          In daily use that is rare, which is why the usual way can pass its
          tests and fail later.
        </p>
        <p className="text-sm">
          Measured on {formatDate(LAB_SETUP.measuredOn)} with PostgreSQL{" "}
          {LAB_SETUP.postgres}.{" "}
          <a href={LAB_SETUP.source} className="text-link">
            Raw results
          </a>
        </p>
      </Chapter>

      <Chapter title="How it stays right">
        <PointList
          points={[
            {
              title: "The database has the last word",
              text: "PostgreSQL itself refuses an entry that does not add up to zero, an invoice that is paid twice and a change to an old entry. That also works when the program has a mistake.",
            },
            {
              title: "An equal amount is not proof",
              text: "Only an explicit invoice or payout number books by itself. Everything else goes to a person, with the reason and suggestions.",
            },
            {
              title: "Corrections are added",
              text: "Nothing in the journal is changed or deleted. A corrected report reverses the old one, and the bank money returns to the queue.",
            },
            {
              title: "Sending twice is safe",
              text: "The answer to a request is stored together with the work. The same request gets the same answer and does nothing new. Two different requests for one payment are another matter: the first wins and the second is refused.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Testing the tests">
        <p>
          Generated histories mix imports, corrections and undos in any order.
          After every step all balances are added up again from the rows
          underneath.
        </p>
        <p>
          A separate script breaks the program in 14 places, one at a time, and
          the tests have to notice each one. At first two went unnoticed, which
          led to a new test and an extra check.
        </p>
      </Chapter>

      <Chapter title="What it does not do">
        <PointList
          points={[
            {
              title: "No real money",
              text: "It has never been used in a company. The bank account numbers have check digits that cannot exist.",
            },
            {
              title: "Customer payments only",
              text: "It works in euros and has no supplier invoices, credit notes or VAT. Outgoing payments stay in the queue for a person.",
            },
            {
              title: "Names, but no roles",
              text: "The journal shows who did what. Everyone with access can do everything.",
            },
          ]}
        />
      </Chapter>
    </ProjectPage>
  );
}

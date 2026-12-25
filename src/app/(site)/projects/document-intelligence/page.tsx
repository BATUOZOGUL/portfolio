import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("document-intelligence");

export default function DocumentIntelligencePage() {
  return (
    <ProjectPage slug="document-intelligence" demoLabel="Review a document">
      <Chapter title="The problem">
        <p>
          Business documents arrive as PDFs and scans, while the information in
          them is needed as records. Typing it over takes time, and a typing
          error in an amount can stay hidden until a payment does not match.
        </p>
        <p>
          <strong>
            This workflow reduces manual entry by extracting structured data and
            validating it before anything else uses it.
          </strong>
        </p>
      </Chapter>

      <Chapter title="How the workflow runs">
        <ol className="grid gap-4 [counter-reset:step]">
          {[
            ["Receive", "A document comes in and starts an n8n workflow."],
            [
              "Extract",
              "Azure Document Intelligence returns fields, each with a confidence value.",
            ],
            [
              "Validate",
              "Plain rules check the arithmetic, the required fields and whether the document is already known.",
            ],
            [
              "Review",
              "A person looks at whatever failed a rule or was read with low confidence.",
            ],
            [
              "Store",
              "Approved data goes to PostgreSQL, where other modules can use it.",
            ],
          ].map(([name, text]) => (
            <li
              key={name}
              className="grid grid-cols-[2.5rem_1fr] [counter-increment:step] before:text-ink before:content-[counter(step)]"
            >
              <p>
                <strong>{name}.</strong> {text}
              </p>
            </li>
          ))}
        </ol>
      </Chapter>

      <Showcase
        demo="document-intelligence"
        title="Take the reviewer’s seat"
        intro="Choose one of six fictional documents, extract its data and decide what happens to it. Edit any value and the checks run again at once."
      >
        <LazyDemo slug="document-intelligence" />
      </Showcase>

      <Chapter title="Engineering considerations">
        <PointList
          points={[
            {
              title: "Extraction is a proposal",
              text: "A model can be confident and wrong. The arithmetic on an invoice is an independent witness: if lines, VAT and total agree, a misread amount is unlikely.",
            },
            {
              title: "Confidence decides who looks",
              text: "Fields below 80% have to be confirmed by a person in this demo. The threshold is a business decision about how many checks a wrong booking is worth.",
            },
            {
              title: "Duplicates are compared loosely",
              text: "“NP-871” and “np 871” are the same invoice. Comparing normalised text catches copies that an exact comparison would miss.",
            },
            {
              title: "Approval is a separate step",
              text: "Even when every check passes, a person approves. The software prepares the decision and shows its reasons.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="What is simulated here">
        <p>
          The values, confidence numbers and reading time in the demo are
          preset. No document leaves your browser and no AI service is called.
          The validation rules, the duplicate check and the calculations are
          working code with tests.
        </p>
      </Chapter>
    </ProjectPage>
  );
}

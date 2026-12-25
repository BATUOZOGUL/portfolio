import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("parts-planner");

export default function PartsPlannerPage() {
  return (
    <ProjectPage slug="parts-planner" demoLabel="Open the planner">
      <Chapter title="The question">
        <p>
          A workshop that runs out of brake pads sends a customer home. A
          workshop that orders too many has its money on a shelf.{" "}
          <strong>How many pieces are enough?</strong>
        </p>
        <p>
          The answer needs two fields at once: the records of a business system,
          and the statistics to say something about weeks that have not happened
          yet. This project brings them together. It was made for this portfolio
          with generated data and is not part of the system at ARN Motors.
        </p>
      </Chapter>

      <Showcase
        demo="parts-planner"
        title="Plan the next order"
        intro="Ask for more certainty, let the suppliers deliver late, or overrule the suggestion, and see what happens to the chance of running out."
      >
        <LazyDemo slug="parts-planner" />
      </Showcase>

      <Chapter title="From history to order">
        <PointList
          points={[
            {
              title: "Test the forecast before using it",
              text: "Four methods forecast every week of the past year, each time with only the data from before that week. The one with the smallest miss is suggested, and you can choose another.",
            },
            {
              title: "Simulate, because an average is not enough",
              text: "Ordering the expected use would leave the shelf empty about half of the time. The planner draws 2,000 possible futures. How far they spread follows from the errors that the method made in the test.",
            },
            {
              title: "Count the weeks that matter",
              text: "An order has to last until the next one arrives. That is the delivery time plus the time until the next order moment.",
            },
            {
              title: "Order whole packs, after approval",
              text: "The suggestion is the smallest number of packs that reaches the wanted certainty. A person can change it and has to approve it.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="What it does not know">
        <PointList
          points={[
            {
              title: "The data is generated",
              text: "Season, growth and rare use were put into the data on purpose. Finding them again shows that the methods work as intended. It says nothing about savings in a real workshop.",
            },
            {
              title: "Planned work is ignored",
              text: "A real system knows which repairs are booked for next week. That would be better information than any forecast.",
            },
            {
              title: "Delivery times are fixed",
              text: "The slider delays every delivery by the same number of weeks. Real suppliers vary, and that spread would have to be simulated too.",
            },
          ]}
        />
      </Chapter>
    </ProjectPage>
  );
}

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
        intro="Ask for more certainty, let the suppliers deliver late, or overrule the suggestion, and see in which week the shelf may be empty."
      >
        <LazyDemo slug="parts-planner" />
      </Showcase>

      <Chapter title="From history to order">
        <PointList
          points={[
            {
              title: "Test the forecast before using it",
              text: "At every week of the past year, four methods forecast the four weeks that follow, with only the data from before. The one with the smallest miss is suggested, and you can choose another.",
            },
            {
              title: "Simulate, because an average is not enough",
              text: "Ordering the expected use would leave the shelf empty about half of the time. The planner draws 2,000 possible futures. How far they spread follows from the errors that the method made in the test.",
            },
            {
              title: "Follow the shelf week by week",
              text: "First the delivery of a week comes in, then the work takes its parts. A total over the whole period would hide a shelf that is empty this week and full again in three.",
            },
            {
              title: "Say what an order cannot solve",
              text: "An order placed today arrives after the delivery time and has to last until the next one. When the shelf may be empty before that, the planner asks for an earlier delivery instead of a larger order.",
            },
            {
              title: "Order whole packs, after approval",
              text: "The suggestion is the smallest number of packs that reaches the wanted certainty. A person can change it and has to approve it.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="A mistake I corrected">
        <p>
          The first version compared the total use of a period with all pieces
          on the shelf and on their way. Take 5 pieces in stock, 20 that arrive
          in the third week and a use of 7 per week. The total of 25 covers the
          21 pieces needed, so that version called it enough. In reality the
          first week is already 2 pieces short.
        </p>
        <p>
          The planner now follows every week. That example is one of its tests.
        </p>
      </Chapter>

      <Chapter title="What it does not know">
        <PointList
          points={[
            {
              title: "The data is generated",
              text: "Season, growth and rare use were put into the data on purpose. Finding them again shows that the methods work as intended. It says nothing about savings in a real workshop.",
            },
            {
              title: "A missed sale is gone",
              text: "Work that finds no part is counted as short and does not come back later. In a real workshop some customers would wait.",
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

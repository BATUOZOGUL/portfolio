import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("graph-colouring");

export default function GraphColouringPage() {
  return (
    <ProjectPage slug="graph-colouring" demoLabel="Colour a graph">
      <Chapter title="The problem">
        <p>
          Give every node of a graph a colour so that connected nodes never
          share one, and use as few colours as possible. It sounds like a puzzle
          and describes real planning problems: exams that share students, radio
          masts that interfere, or jobs that need the same machine.
        </p>
        <p>
          In a university project I implemented graph-colouring algorithms to
          solve constraint problems of this kind.
        </p>
      </Chapter>

      <Showcase
        demo="graph-colouring"
        title="Try it by hand first"
        intro="Choose a colour and select nodes. Conflicts are shown at once. Then let the algorithm continue where you stopped."
      >
        <LazyDemo slug="graph-colouring" />
      </Showcase>

      <Chapter title="Why it is hard">
        <PointList
          points={[
            {
              title: "Checking is easy, finding is not",
              text: "A conflict takes one look at each edge. Finding the smallest number of colours has no known method that stays fast for every large graph.",
            },
            {
              title: "Order matters",
              text: "A simple algorithm that takes the nodes in a poor order uses more colours than necessary.",
            },
            {
              title: "DSATUR chooses the order as it goes",
              text: "It always continues with the node that sees the most different colours already. It is quick and often good, but it does not promise the optimum.",
            },
          ]}
        />
      </Chapter>
    </ProjectPage>
  );
}

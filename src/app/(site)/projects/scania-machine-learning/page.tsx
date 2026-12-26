import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { ThesisResults } from "@/components/project/thesis-results";
import { LupiDiagram } from "@/features/lupi/lupi-diagram";

export const metadata = projectMetadata("scania-machine-learning");

export default function LupiPage() {
  return (
    <ProjectPage slug="scania-machine-learning" demoLabel="See how it works">
      <Chapter title="Research question">
        <p className="text-xl text-ink">
          How do methods that learn from privileged information behave when that
          information comes from very different sources?
        </p>
        <p>
          I compared two domains: faults in the air pressure system of Scania
          trucks, using a public Kaggle dataset, and win or loss prediction in a
          competitive game, League of Legends.
        </p>
      </Chapter>

      <Chapter title="Problem definition">
        <p>
          During development you often know more than you will know later. A
          finished match has a complete history, and a test vehicle can be
          examined in detail. At the moment a prediction is needed, much of that
          is missing.
        </p>
        <p>
          Standard machine learning discards such information.{" "}
          <strong>Learning Using Privileged Information (LUPI)</strong>, a
          framework proposed by Vapnik and Vashist, tries to benefit from it
          during training only.
        </p>
      </Chapter>

      <Showcase
        demo="scania-machine-learning"
        title="Training is not the same as use"
        intro="Switch between the two methods and the two phases, and watch which information reaches the model."
      >
        <LupiDiagram />
      </Showcase>

      <Chapter title="Privileged information in both domains">
        <PointList
          points={[
            {
              title: "Game: it exists naturally",
              text: "The model sees a match at an early moment. Later moments of the same match are the privileged information.",
            },
            {
              title: "Trucks: it has to be constructed",
              text: "The dataset has no second source. Sensor features were ranked by their correlation with the outcome, and subsets of them served as privileged information.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Methodology">
        <PointList
          points={[
            {
              title: "A support vector machine in LUPI style",
              text: "Trained with stochastic sub-gradient steps, inspired by the Pegasos algorithm, and compared with a standard linear version.",
            },
            {
              title: "Knowledge distillation",
              text: "A teacher model with access to more information provides soft predictions, from which a student model learns.",
            },
            {
              title: "One pipeline for both domains",
              text: "Preprocessing, feature selection and evaluation followed the same steps, so that differences come from the information and not from the setup.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Evaluation approach">
        <PointList
          points={[
            {
              title: "No leakage between moments",
              text: "All moments of one match stay together in either the training or the test set. Splitting them by row would let the model see its own answer.",
            },
            {
              title: "A measure that suits rare events",
              text: "Truck failures are rare, so predicting “no failure” every time would look accurate. The area under the precision-recall curve shows whether failures are actually found.",
            },
            {
              title: "Tuning inside the training data",
              text: "Settings were chosen with a validation split within the training set. The test set was kept for the final comparison.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Results">
        <div className="text-ink">
          <ThesisResults />
        </div>
        <p>
          The two measures answer different questions, so compare within a row
          and not between rows. The figures come from the code on GitHub, which
          gives the same scores for the support vector machines as my thesis and
          slightly different ones for the student models.
        </p>
        <p>
          For the trucks I also gave the student model fewer sensors, step by
          step. With a teacher it scored higher in 31 of 36 comparisons, by less
          than 0.01 on average. The number of sensors mattered far more.
        </p>
        <p>
          Everything was measured with one split of the data and one random
          seed. Differences in the third decimal can be chance.
        </p>
      </Chapter>

      <Chapter title="Technical challenges">
        <PointList
          points={[
            {
              title: "Strong class imbalance",
              text: "Few failures among many normal cases, which affects training as well as evaluation.",
            },
            {
              title: "Missing sensor values",
              text: "Gaps were filled with the median of the training data, which is not pulled along by outliers.",
            },
            {
              title: "Two kinds of features",
              text: "Regular and privileged features live in separate spaces and need their own scaling.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="Lessons learned">
        <p>
          <strong>More information does not automatically help.</strong> In the
          game data, knowledge of the future did not improve on the baseline. In
          the truck data, carefully constructed privileged information did.
        </p>
        <p>
          What matters is whether the extra information matches what the model
          can express later. Repeating every comparison with several splits
          would show which differences remain.
        </p>
      </Chapter>
    </ProjectPage>
  );
}

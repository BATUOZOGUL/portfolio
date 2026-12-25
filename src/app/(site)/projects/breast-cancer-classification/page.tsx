import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("breast-cancer-classification");

export default function BreastCancerPage() {
  return (
    <ProjectPage
      slug="breast-cancer-classification"
      demoLabel="Move the threshold"
    >
      <Chapter title="The project">
        <p>
          As part of an academic project I developed machine learning models
          that classify cases in a breast cancer dataset. The aim was to go
          through the complete workflow with care, not to build a medical
          product.
        </p>
      </Chapter>

      <Chapter title="The general workflow">
        <PointList
          points={[
            {
              title: "Understand the data",
              text: "Look at distributions, missing values and the balance between classes before choosing a model.",
            },
            {
              title: "Prepare it",
              text: "Fill gaps, encode categories and scale numbers. These steps are learned from the training data only, so nothing leaks from the test set.",
            },
            {
              title: "Deal with imbalance",
              text: "If one class is rare, a model can ignore it and still look accurate. Resampling the training data or weighting errors counters that.",
            },
            {
              title: "Select features",
              text: "Fewer, more relevant inputs make a model easier to explain and less likely to memorise noise.",
            },
            {
              title: "Compare models fairly",
              text: "Cross-validation tests each candidate on several splits, so that one lucky split does not decide.",
            },
            {
              title: "Evaluate for the purpose",
              text: "Which mistakes matter most depends on the use. That is the subject of the demonstration.",
            },
          ]}
        />
      </Chapter>

      <Showcase
        demo="breast-cancer-classification"
        title="One model, many possible decisions"
        intro="A classifier returns a score. Someone has to decide from which score a case is flagged. Move the line and see who pays for it."
      >
        <LazyDemo slug="breast-cancer-classification" />
      </Showcase>

      <Chapter title="What the threshold teaches">
        <p>
          In screening, a missed case is usually worse than a false alarm, which
          argues for a lower threshold. More false alarms mean more people who
          worry and more follow-up examinations. A single accuracy figure hides
          that trade-off.
        </p>
        <p>
          The scores in the demo are invented. I do not publish performance
          figures of the original project here.
        </p>
      </Chapter>
    </ProjectPage>
  );
}

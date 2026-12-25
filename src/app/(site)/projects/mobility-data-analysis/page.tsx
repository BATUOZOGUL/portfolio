import {
  Chapter,
  PointList,
  ProjectPage,
  projectMetadata,
  Showcase,
} from "@/components/project/project-page";
import { LazyDemo } from "@/features/lazy-demo";

export const metadata = projectMetadata("mobility-data-analysis");

export default function MobilityPage() {
  return (
    <ProjectPage
      slug="mobility-data-analysis"
      demoLabel="Explore the dashboard"
    >
      <Chapter title="Context">
        <p>
          At Sustainably.io I analysed driving data for the Low Carbon Mobility
          Management project (LCMM). I examined fuel consumption and CO₂
          emissions with reference to the criteria of WLTP, the standardised
          test procedure for light vehicles.
        </p>
        <p>
          In the same internship I contributed to 3DXverse, a digital-twin
          project co-funded by the EU, and helped to make technical work
          understandable for non-technical stakeholders.
        </p>
      </Chapter>

      <Showcase
        demo="mobility-data-analysis"
        title="From trips to a comparison"
        intro="A dashboard with 180 generated trips. Filter by vehicle or driving pattern and every figure follows."
      >
        <LazyDemo slug="mobility-data-analysis" />
      </Showcase>

      <Chapter title="Choices behind the numbers">
        <PointList
          points={[
            {
              title: "Averages are weighted by distance",
              text: "Total fuel divided by total distance. Take 2 km in town at 10 litres per 100 km and 98 km on the motorway at 5. The average of the two trips is 7.5, but the car really used 5.1.",
            },
            {
              title: "The reference changes with the filter",
              text: "It is weighted by the same distances as the trips on display. Otherwise a selection with many van trips would look inefficient for the wrong reason.",
            },
            {
              title: "CO₂ follows from fuel",
              text: "The demo uses common approximations of 2.31 kg per litre of petrol and 2.68 kg per litre of diesel.",
            },
            {
              title: "The spread stays visible",
              text: "An average hides how much trips differ. The last chart shows each of them.",
            },
          ]}
        />
      </Chapter>

      <Chapter title="About the data">
        <p>
          The trips, vehicles and reference values are generated for this page.
          They do not come from the LCMM project and say nothing about its
          findings.
        </p>
      </Chapter>
    </ProjectPage>
  );
}

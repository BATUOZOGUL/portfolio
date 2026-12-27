import Link from "next/link";
import { ContactDetails } from "@/components/contact-details";
import { EventRipple } from "@/components/home/event-ripple";
import { Experience } from "@/components/home/experience";
import { FeatureSection } from "@/components/home/feature-section";
import { Hero } from "@/components/home/hero";
import { MoreProjects } from "@/components/home/more-projects";
import { PlannerFigure } from "@/components/home/planner-figure";
import { Skills } from "@/components/home/skills";
import { JsonLd } from "@/components/json-ld";
import { LabTable } from "@/components/project/lab-table";
import { Section } from "@/components/section";
import { buttonClass } from "@/components/ui/button";
import { profile, siteUrl } from "@/content/profile";
import { getProject } from "@/content/projects";

const personData = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  jobTitle: "ERP Developer",
  worksFor: { "@type": "Organization", name: "ARN Motors" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Maastricht University" },
  knowsLanguage: ["tr", "en", "fr"],
  sameAs: Object.values(profile.links).filter((link) => link !== null),
};

export default function HomePage() {
  const { repository } = getProject("payout-ledger");
  const [lead, ...paragraphs] = profile.about;

  return (
    <>
      <JsonLd data={personData} />
      <Hero />

      <FeatureSection
        id="work"
        title="One system for the whole dealership"
        actions={
          <>
            <Link href="/projects/dealership-erp" className={buttonClass()}>
              Read the case study
            </Link>
            <Link
              href="/demo/dealership-erp"
              className={buttonClass("secondary")}
            >
              Open the demo
            </Link>
          </>
        }
        figure={<EventRipple />}
      >
        <p>
          At ARN Motors I develop one system for motorcycle inventory,
          accounting records, workshop spare parts and reporting.
        </p>
        <p>
          In separate tools, the same fact has to be entered several times, and
          nobody is sure which copy is right. I work directly with the staff and
          develop what they need end to end, from the database to the screens.
        </p>
        <p>
          The real system stays private. The demo is a miniature with invented
          data.
        </p>
      </FeatureSection>

      <FeatureSection
        id="ledger"
        title="What if it goes wrong?"
        className="bg-raised"
        actions={
          <>
            <Link href="/projects/payout-ledger" className={buttonClass()}>
              How it stays right
            </Link>
            <Link
              href="/demo/payout-ledger"
              className={buttonClass("secondary")}
            >
              Cause a collision
            </Link>
            <a href={repository} className={buttonClass("quiet")}>
              Code on GitHub
            </a>
          </>
        }
        figure={<LabTable />}
      >
        <p>
          Payout Ledger matches payments to invoices, also when requests repeat,
          collide or stop halfway.
        </p>
        <p>
          I caused four accidents on purpose, in the usual kind of program and
          in this one, and counted how often the books were wrong.
        </p>
      </FeatureSection>

      <FeatureSection
        id="planner"
        title="How many parts are enough?"
        actions={
          <>
            <Link href="/projects/parts-planner" className={buttonClass()}>
              How it works
            </Link>
            <Link
              href="/demo/parts-planner"
              className={buttonClass("secondary")}
            >
              Open the planner
            </Link>
          </>
        }
        figure={<PlannerFigure />}
      >
        <p>
          The Parts Demand Planner forecasts what a workshop will use and
          proposes what to order.
        </p>
        <p>
          It follows the shelf week by week in 2,000 simulated futures. My first
          version only compared totals and missed a shelf that was empty in the
          first week.
        </p>
        <p>Made for this portfolio, with generated data.</p>
      </FeatureSection>

      <Section
        id="projects"
        title="More projects"
        className="border-t border-line"
      >
        <MoreProjects />
      </Section>

      <Section
        id="experience"
        title="Experience"
        className="border-t border-line bg-raised"
      >
        <Experience />
      </Section>

      <section
        id="about"
        aria-labelledby="about-title"
        className="border-t border-line"
      >
        <div className="page-width grid gap-x-16 gap-y-8 py-16 md:py-20 lg:grid-cols-[4fr_7fr]">
          <h2
            id="about-title"
            className="text-[2rem] display md:text-[2.75rem]"
          >
            About me
          </h2>
          <div>
            <div className="max-w-[64ch]">
              <p className="text-xl leading-relaxed">{lead}</p>
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-5 text-lg text-ink-soft">
                  {paragraph}
                </p>
              ))}
            </div>
            <h3 id="skills" className="mt-12 mb-4 text-xl heading">
              What I work with, and where I used it
            </h3>
            <Skills />
          </div>
        </div>
      </section>

      <Section
        id="contact"
        title="Let’s talk about your team"
        intro="I am interested in software engineering, data and automation roles in the Netherlands and internationally."
        className="border-t border-line"
      >
        <ContactDetails />
      </Section>
    </>
  );
}

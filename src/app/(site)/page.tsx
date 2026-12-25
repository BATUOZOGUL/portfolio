import Link from "next/link";
import { ContactDetails } from "@/components/contact-details";
import { ArchitectureExplorer } from "@/components/diagrams/architecture-explorer";
import { DemoPreviews } from "@/components/home/demo-previews";
import { EventRipple } from "@/components/home/event-ripple";
import { ExperienceTimeline } from "@/components/home/experience-timeline";
import { Hero } from "@/components/home/hero";
import { LedgerFeature } from "@/components/home/ledger-feature";
import { PlannerFeature } from "@/components/home/planner-feature";
import { SelectedProjects } from "@/components/home/selected-projects";
import { SkillsTable } from "@/components/home/skills-table";
import { JsonLd } from "@/components/json-ld";
import { Section } from "@/components/section";
import { buttonClass } from "@/components/ui/button";
import { education } from "@/content/experience";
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
  const erp = getProject("dealership-erp");
  const [lead, ...paragraphs] = profile.about;

  return (
    <>
      <JsonLd data={personData} />
      <Hero />

      <section
        id="about"
        aria-labelledby="about-title"
        className="border-y border-line bg-raised"
      >
        <div className="page-width grid gap-x-16 gap-y-8 py-16 md:py-20 lg:grid-cols-[4fr_7fr]">
          <h2
            id="about-title"
            className="text-[2rem] display md:text-[2.75rem]"
          >
            About me
          </h2>
          <div className="max-w-[64ch]">
            <p className="text-xl leading-relaxed">{lead}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-5 text-lg text-ink-soft">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <Section
        id="work"
        title="One system for the whole dealership"
        intro="At ARN Motors in Apeldoorn I develop an integrated management system that connects motorcycle inventory, accounting records, workshop spare parts and reporting."
      >
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.45fr] lg:gap-16">
          <div>
            <p className="text-lg">
              A dealership runs on processes that touch each other all day.
              Handled in separate tools, the same fact has to be entered several
              times, and nobody is sure which copy is right.
            </p>
            <p className="mt-5 text-ink-soft">
              I work directly with the staff, translate what they need into
              features, and develop them end to end: the relationships between
              modules, the database, the backend, the integrations and the
              screens people use.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
              {erp.technologies.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
            <Link
              href="/projects/dealership-erp"
              className={buttonClass("primary", "regular", "mt-8")}
            >
              Read the case study
            </Link>
          </div>
          <EventRipple />
        </div>
      </Section>

      <Section
        id="demos"
        title="Try the software, not a screenshot"
        intro="Production systems and real records stay private. I rebuilt the ideas behind them as working demonstrations with invented data."
        className="border-y border-line bg-raised"
      >
        <DemoPreviews />
      </Section>

      <Section
        id="architecture"
        title="How the pieces fit together"
        intro="A conceptual view of a business system of this kind. Select a component to see what it is responsible for. It does not document the production setup at ARN Motors."
      >
        <ArchitectureExplorer />
      </Section>

      <Section
        id="ledger"
        title="What if it goes wrong?"
        intro="Payout Ledger matches payments to invoices. I caused four accidents on purpose, in the usual kind of program and in this one, and counted how often the books were wrong."
        className="border-t border-line bg-raised"
      >
        <LedgerFeature />
      </Section>

      <Section
        id="projects"
        title="Research and data projects"
        className="border-t border-line"
      >
        <div className="grid gap-12 lg:gap-16">
          <PlannerFeature />
          <SelectedProjects />
        </div>
      </Section>

      <Section
        id="experience"
        title="Experience"
        className="border-t border-line bg-raised"
      >
        <ExperienceTimeline />
      </Section>

      <Section
        id="skills"
        title="What I work with, and where I used it"
        intro="No percentages. Each entry says in which setting I used it."
      >
        <SkillsTable />
      </Section>

      <section
        id="education"
        aria-labelledby="education-title"
        className="border-t border-line py-16 md:py-20"
      >
        <div className="page-width grid gap-x-16 gap-y-10 lg:grid-cols-[4fr_7fr]">
          <h2
            id="education-title"
            className="text-[2rem] display md:text-[2.75rem]"
          >
            Education
          </h2>
          <div className="grid gap-10">
            <ul>
              {education.map((school) => (
                <li
                  key={school.name}
                  className="grid gap-x-8 gap-y-1 border-t border-line py-5 last:border-b sm:grid-cols-[1fr_auto]"
                >
                  <h3 className="text-xl heading">{school.name}</h3>
                  <p className="text-ink-soft sm:text-right">{school.period}</p>
                  <p>{school.qualification}</p>
                  <p className="text-ink-soft sm:text-right">{school.place}</p>
                </li>
              ))}
            </ul>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="heading">Languages</dt>
                {profile.languages.map(({ name, level }) => (
                  <dd key={name} className="mt-1">
                    {name}, <span className="text-ink-soft">{level}</span>
                  </dd>
                ))}
              </div>
              <div>
                <dt className="heading">Outside work</dt>
                <dd className="mt-1">{profile.interests}</dd>
              </div>
            </dl>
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

import { Download, Mail } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { profile } from "@/content/profile";
import { RecordTrace } from "./record-trace";

const FACTS = [
  { term: "Now", detail: "ERP Developer at ARN Motors, Apeldoorn" },
  {
    term: "Degree",
    detail: "BSc Data Science and AI, Maastricht University, 2026",
  },
  { term: "Works with", detail: "TypeScript, React, Next.js, PostgreSQL" },
  { term: "Languages", detail: "English C1, French B2, Turkish native" },
];

export function Hero() {
  return (
    <section className="page-width pt-14 pb-16 lg:pt-20">
      <div className="grid items-start gap-12 lg:grid-cols-[5fr_6fr] lg:gap-14">
        <div>
          <h1 className="text-[clamp(3rem,7.4vw,5.5rem)] display">
            {profile.name}
          </h1>
          <p className="mt-4 text-xl heading text-accent">{profile.title}</p>
          <p className="mt-8 max-w-[24ch] text-2xl heading md:text-[1.75rem]">
            {profile.statement}
          </p>
          <p className="mt-5 max-w-[54ch] text-ink-soft">
            {profile.introduction}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo/dealership-erp"
              className={buttonClass("primary")}
            >
              Try the ERP demo
            </Link>
            <a
              href={profile.cvPath}
              download
              className={buttonClass("secondary")}
            >
              <Download size={17} aria-hidden /> Download CV
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
            {profile.links.linkedin ? (
              <li>
                <a href={profile.links.linkedin} className="text-link">
                  LinkedIn
                </a>
              </li>
            ) : null}
            {profile.links.github ? (
              <li>
                <a href={profile.links.github} className="text-link">
                  GitHub
                </a>
              </li>
            ) : null}
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 text-link"
              >
                <Mail size={16} aria-hidden /> {profile.email}
              </a>
            </li>
          </ul>
        </div>
        <RecordTrace />
      </div>

      <dl className="mt-16 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map(({ term, detail }) => (
          <div key={term}>
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="mt-1 max-w-[30ch] leading-snug">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

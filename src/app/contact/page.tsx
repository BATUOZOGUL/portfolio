import type { Metadata } from "next";
import { ContactDetails } from "@/components/contact-details";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${profile.name} about software engineering, data and automation roles.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="page-width grid gap-x-16 gap-y-14 py-14 md:py-24 lg:grid-cols-[7fr_4fr]">
      <div>
        <h1 className="text-4xl display md:text-6xl">Contact</h1>
        <p className="mt-6 mb-10 max-w-[52ch] text-xl text-ink-soft">
          The quickest way to reach me is by email. Tell me a little about the
          team and the problem you are working on.
        </p>
        <ContactDetails />
      </div>
      <dl className="grid content-start gap-6 border-line lg:border-l lg:pl-10">
        {[
          ["Based in", profile.location],
          ["Current role", "ERP Developer at ARN Motors"],
          [
            "Languages",
            profile.languages
              .map(({ name, level }) => `${name} (${level})`)
              .join(", "),
          ],
          [
            "Interested in",
            "Software engineering, frontend and backend development, AI, data and process automation",
          ],
        ].map(([term, detail]) => (
          <div key={term}>
            <dt className="text-sm text-ink-soft">{term}</dt>
            <dd className="mt-0.5">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

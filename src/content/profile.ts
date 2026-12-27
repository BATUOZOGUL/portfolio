export interface ProfileLinks {
  github: string | null;
  linkedin: string | null;
}

export const profile = {
  name: "Batu Ozogul",
  title: "Software developer for ERP and applied data science",
  location: "The Netherlands",
  email: "batuozogul.um@gmail.com",
  cvPath: "/cv/batu-ozogul-cv.pdf",
  statement:
    "I build software for the people who sell, service and account for motorcycles.",
  introduction:
    "At ARN Motors in the Netherlands I work with dealership staff to connect inventory, invoices and workshop records in one system.",
  description:
    "Batu Ozogul is a software developer and Data Science & AI graduate in the Netherlands, building ERP software, document automation and data tools.",
  about: [
    "What interests me most is how the parts of a complex system fit together, and how software can make a working day easier.",
    "I like taking an idea from the first description of a business problem through implementation, testing and steady improvement. I am looking for a role where I can grow as a software engineer and contribute to meaningful products alongside an experienced team. Outside work I play padel and run.",
  ],
  languages: [
    { name: "Turkish", level: "Native" },
    { name: "English", level: "C1" },
    { name: "French", level: "B2" },
  ],
  /** Set a link to null to hide it everywhere on the site. */
  links: {
    github: "https://github.com/BATUOZOGUL",
    linkedin: null,
  } satisfies ProfileLinks as ProfileLinks,
};

/** Public address of the site, used for metadata, the sitemap and structured data. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

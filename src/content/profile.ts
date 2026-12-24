export interface ProfileLinks {
  github: string | null;
  linkedin: string | null;
}

export const profile = {
  name: "Batu Ozogul",
  title: "Software Developer & Data Science Graduate",
  location: "The Netherlands",
  email: "batuozogul.um@gmail.com",
  cvPath: "/cv/batu-ozogul-cv.pdf",
  statement:
    "I build software that connects data, people and everyday business operations.",
  introduction:
    "I am a Data Science and Artificial Intelligence graduate from Maastricht University, currently developing an integrated ERP system for a motorcycle dealership in the Netherlands.",
  description:
    "Batu Ozogul is a software developer and Data Science & AI graduate in the Netherlands, building ERP software, document automation and data tools.",
  about: [
    "I graduated from Maastricht University in 2026 with a Bachelor’s degree in Data Science and Artificial Intelligence. What interests me most is how the parts of a complex system fit together, and how software can make a working day easier.",
    "At ARN Motors I work closely with dealership staff to understand what they need and turn it into practical software. That covers architecture, frontend and backend development, database design, data analysis and AI-assisted automation.",
    "I like taking an idea from the first description of a business problem through implementation, testing and steady improvement. I am looking for a role where I can grow as a software engineer and contribute to meaningful products alongside an experienced team.",
  ],
  languages: [
    { name: "Turkish", level: "Native" },
    { name: "English", level: "C1" },
    { name: "French", level: "B2" },
  ],
  interests: "Padel and running",
  /** Set a link to null to hide it everywhere on the site. */
  links: {
    github: "https://github.com/BATUOZOGUL",
    linkedin: null,
  } satisfies ProfileLinks as ProfileLinks,
};

/** Public address of the site, used for metadata, the sitemap and structured data. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

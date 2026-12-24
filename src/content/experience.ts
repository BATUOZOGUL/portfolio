export interface Role {
  id: string;
  title: string;
  organisation: string;
  place: string | null;
  period: string;
  /** Months for the timeline, as "YYYY-MM". An open end means the role is current. */
  start: string;
  end: string | null;
  points: string[];
}

export const roles: Role[] = [
  {
    id: "arn-motors",
    title: "ERP Developer",
    organisation: "ARN Motors",
    place: "Apeldoorn, the Netherlands",
    period: "June 2026 – Present",
    start: "2026-06",
    end: null,
    points: [
      "Work directly with dealership employees and translate operational needs into software requirements.",
      "Design interconnected ERP modules for inventory, accounting records and workshop spare parts.",
      "Develop frontend and backend functionality.",
      "Analyse inventory and service data.",
      "Work with database and automation technologies.",
    ],
  },
  {
    id: "sustainably",
    title: "Data Science & EU Projects Intern",
    organisation: "Sustainably.io",
    place: null,
    period: "January 2026 – May 2026",
    start: "2026-01",
    end: "2026-05",
    points: [
      "Analysed driving data within the Low Carbon Mobility Management (LCMM) project, examining fuel consumption and CO₂ emissions.",
      "Contributed to activities of 3DXverse, a digital-twin project co-funded by the EU.",
      "Supported communication and dissemination through the ERTICO network.",
      "Took part in project conferences in Portugal and Istanbul.",
    ],
  },
  {
    id: "deka",
    title: "Chip Inspection Systems Intern",
    organisation: "DEKA",
    place: "Istanbul, Türkiye",
    period: "Summer 2023",
    start: "2023-06",
    end: "2023-08",
    points: [
      "Wrote C# code while contributing to the development of a chip scanner that identifies defective chips.",
      "Gained exposure to software in industrial quality control.",
    ],
  },
];

export interface School {
  name: string;
  qualification: string;
  period: string;
  place: string;
}

export const education: School[] = [
  {
    name: "Maastricht University",
    qualification: "BSc Data Science and Artificial Intelligence",
    period: "2022 – 2026",
    place: "The Netherlands",
  },
  {
    name: "Lycée Notre Dame de Sion",
    qualification: "French high school",
    period: "2017 – 2022",
    place: "Istanbul, Türkiye",
  },
];

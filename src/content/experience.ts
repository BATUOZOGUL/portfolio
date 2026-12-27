export interface Role {
  id: string;
  title: string;
  organisation: string;
  place: string | null;
  period: string;
  points: string[];
}

export const roles: Role[] = [
  {
    id: "arn-motors",
    title: "ERP Developer",
    organisation: "ARN Motors",
    place: "Apeldoorn, the Netherlands",
    period: "June 2026 – Present",
    points: [
      "Work directly with dealership staff to understand their day, find where time is lost and turn that into requirements.",
      "Design the structure of an ERP system that connects motorcycle inventory, accounting records and workshop spare parts.",
      "Build the user interfaces and backend features, and plan how the modules share data as the system grows.",
      "Analyse stock and service data for operational tracking and reporting.",
    ],
  },
  {
    id: "sustainably",
    title: "Data Science & EU Projects Intern",
    organisation: "Sustainably.io",
    place: null,
    period: "January 2026 – May 2026",
    points: [
      "Analysed driving data for the Low Carbon Mobility Management (LCMM) project and examined fuel consumption and CO₂ emissions with reference to WLTP criteria.",
      "Contributed to 3DXverse, a digital-twin project co-funded by the EU, and to its communication through the ERTICO network.",
      "Joined project conferences in Portugal and Istanbul and helped to explain technical work to people without a technical background.",
    ],
  },
  {
    id: "deka",
    title: "Chip Inspection Systems Intern",
    organisation: "DEKA",
    place: "Istanbul, Türkiye",
    period: "Summer 2023",
    points: [
      "Wrote C# code while contributing to a scanner that finds defective chips during quality control.",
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

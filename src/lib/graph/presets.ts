import type { Edge, Graph } from "./colouring";

interface GraphPreset {
  id: string;
  name: string;
  description: string;
  graph: Graph;
}

function ring(count: number, radius: number, prefix: string, turn = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2 + turn;
    return {
      id: `${prefix}${index + 1}`,
      // Rounded so that server and browser render the same markup.
      x: Math.round(200 + radius * Math.cos(angle)),
      y: Math.round(180 + radius * Math.sin(angle)),
    };
  });
}

const petersenEdges: Edge[] = Array.from(
  { length: 5 },
  (_, index) => index,
).flatMap((index): Edge[] => [
  [`A${index + 1}`, `A${((index + 1) % 5) + 1}`],
  [`A${index + 1}`, `B${index + 1}`],
  [`B${index + 1}`, `B${((index + 2) % 5) + 1}`],
]);

const wheelEdges: Edge[] = Array.from(
  { length: 5 },
  (_, index) => index,
).flatMap((index): Edge[] => [
  [`A${index + 1}`, `A${((index + 1) % 5) + 1}`],
  [`A${index + 1}`, "H"],
]);

/** Two rows of three. A node is joined to the two that are not opposite. */
const pairNumbers = [1, 2, 3];
const pairEdges: Edge[] = pairNumbers.flatMap((from) =>
  pairNumbers
    .filter((to) => to !== from)
    .map((to): Edge => [`A${from}`, `B${to}`]),
);

export const GRAPH_PRESETS: readonly GraphPreset[] = [
  {
    id: "timetable",
    name: "Exam timetable",
    description:
      "Each node is an exam. An edge means some students sit both, so the two need different time slots.",
    graph: {
      nodes: [
        { id: "Alg", x: 90, y: 70 },
        { id: "Stat", x: 220, y: 45 },
        { id: "ML", x: 335, y: 110 },
        { id: "DB", x: 60, y: 200 },
        { id: "Net", x: 190, y: 180 },
        { id: "Log", x: 325, y: 240 },
        { id: "Opt", x: 130, y: 310 },
        { id: "Sim", x: 250, y: 320 },
      ],
      edges: [
        ["Alg", "Stat"],
        ["Alg", "DB"],
        ["Alg", "Net"],
        ["Stat", "ML"],
        ["Stat", "Net"],
        ["ML", "Net"],
        ["ML", "Log"],
        ["DB", "Net"],
        ["DB", "Opt"],
        ["Net", "Opt"],
        ["Net", "Log"],
        ["Log", "Sim"],
        ["Opt", "Sim"],
      ],
    },
  },
  {
    id: "petersen",
    name: "Petersen graph",
    description:
      "Ten nodes with three neighbours each. It contains no triangle, yet two colours are not enough.",
    graph: {
      nodes: [...ring(5, 150, "A"), ...ring(5, 72, "B")],
      edges: petersenEdges,
    },
  },
  {
    id: "wheel",
    name: "Odd wheel",
    description:
      "A hub joined to a ring of five. The odd ring needs three colours, and the hub needs one more.",
    graph: {
      nodes: [...ring(5, 140, "A"), { id: "H", x: 200, y: 180 }],
      edges: wheelEdges,
    },
  },
  {
    id: "order",
    name: "Bad order",
    description:
      "Two colours are enough: one for the upper row and one for the lower. An algorithm that takes A1, B1, A2, B2, A3, B3 in that order needs three.",
    graph: {
      // The list order is the order in which the simple algorithm works.
      nodes: pairNumbers.flatMap((number) => [
        { id: `A${number}`, x: 120 * number - 40, y: 100 },
        { id: `B${number}`, x: 120 * number - 40, y: 270 },
      ]),
      edges: pairEdges,
    },
  },
];

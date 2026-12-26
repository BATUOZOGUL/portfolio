export type NodeId = string;
export type Edge = readonly [NodeId, NodeId];

/** Colour index per node. A node that is absent has no colour yet. */
export type Colouring = Readonly<Record<NodeId, number>>;

export interface Graph {
  nodes: readonly { id: NodeId; x: number; y: number }[];
  edges: readonly Edge[];
}

export function neighboursOf(graph: Graph, nodeId: NodeId): NodeId[] {
  return graph.edges.flatMap(([from, to]) => {
    if (from === nodeId) return [to];
    if (to === nodeId) return [from];
    return [];
  });
}

/** Edges whose two ends share a colour. An empty result means the colouring is valid. */
export function findConflicts(graph: Graph, colouring: Colouring): Edge[] {
  return graph.edges.filter(
    ([from, to]) =>
      colouring[from] !== undefined && colouring[from] === colouring[to],
  );
}

export function countColours(colouring: Colouring): number {
  return new Set(Object.values(colouring)).size;
}

function smallestFreeColour(
  graph: Graph,
  nodeId: NodeId,
  colouring: Colouring,
): number {
  const taken = new Set(
    neighboursOf(graph, nodeId).map((neighbour) => colouring[neighbour]),
  );
  let colour = 0;
  while (taken.has(colour)) colour += 1;
  return colour;
}

/**
 * One step of DSATUR: colour the node that sees the most different colours,
 * breaking ties by the number of neighbours. Returns null when all are coloured.
 */
export function nextDsaturStep(
  graph: Graph,
  colouring: Colouring,
): { nodeId: NodeId; colour: number; saturation: number } | null {
  let best: { nodeId: NodeId; saturation: number; degree: number } | null =
    null;

  for (const { id } of graph.nodes) {
    if (colouring[id] !== undefined) continue;
    const neighbours = neighboursOf(graph, id);
    const saturation = new Set(
      neighbours
        .map((neighbour) => colouring[neighbour])
        .filter((colour) => colour !== undefined),
    ).size;
    const degree = neighbours.length;
    if (
      !best ||
      saturation > best.saturation ||
      (saturation === best.saturation && degree > best.degree)
    ) {
      best = { nodeId: id, saturation, degree };
    }
  }

  if (!best) return null;
  return {
    nodeId: best.nodeId,
    saturation: best.saturation,
    colour: smallestFreeColour(graph, best.nodeId, colouring),
  };
}

/** Colours the nodes in the order of the list, without looking ahead. */
export function solveInOrder(graph: Graph): Colouring {
  let colouring: Colouring = {};
  for (const { id } of graph.nodes) {
    const colour = smallestFreeColour(graph, id, colouring);
    colouring = { ...colouring, [id]: colour };
  }
  return colouring;
}

export function solveWithDsatur(graph: Graph): Colouring {
  let colouring: Colouring = {};
  let step = nextDsaturStep(graph, colouring);
  while (step) {
    colouring = { ...colouring, [step.nodeId]: step.colour };
    step = nextDsaturStep(graph, colouring);
  }
  return colouring;
}

export interface GraphNode {
  id: string;
  label: string;
  domain: string;
  color: string;
  size: number;
}

export interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

/**
 * Computes deterministic 3D spherical positions for 0, 1, or N nodes.
 * Handles 0 and 1 node safely without division-by-zero / NaN.
 */
export function computeSphericalPositions(
  nodes: GraphNode[],
  radiusScale = 4.6
): Record<string, Vec3Tuple> {
  const positions: Record<string, Vec3Tuple> = {};
  if (!nodes || nodes.length === 0) {
    return positions;
  }

  if (nodes.length === 1) {
    positions[nodes[0].id] = { x: 0, y: 0, z: 0 };
    return positions;
  }

  const phi = Math.PI * (3 - Math.sqrt(5));
  const denom = nodes.length - 1;

  nodes.forEach((node, i) => {
    const y = 1 - (i / denom) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;

    positions[node.id] = {
      x: Math.cos(theta) * r * radiusScale,
      y: y * radiusScale,
      z: Math.sin(theta) * r * radiusScale,
    };
  });

  return positions;
}

/**
 * Validates node and edge relationships: removes dangling edges,
 * self-loops, and duplicate edges, and normalizes dark node colors.
 */
export function validateGraph(nodes: GraphNode[], edges: GraphEdge[]) {
  const nodeMap = new Map<string, GraphNode>();

  for (const node of nodes || []) {
    if (!node?.id || !node?.label) continue;
    const normalizedColor =
      !node.color || node.color.toLowerCase() === "#000000"
        ? "#C5CBD3"
        : node.color;
    nodeMap.set(node.id, {
      ...node,
      color: normalizedColor,
      size: Number.isFinite(node.size) && node.size > 0 ? node.size : 2,
    });
  }

  const seenEdges = new Set<string>();
  const validEdges: GraphEdge[] = [];

  for (const edge of edges || []) {
    if (!edge?.sourceId || !edge?.targetId) continue;
    if (edge.sourceId === edge.targetId) continue;
    if (!nodeMap.has(edge.sourceId) || !nodeMap.has(edge.targetId)) continue;

    const pairKey = [edge.sourceId, edge.targetId].sort().join("::");
    if (seenEdges.has(pairKey)) continue;
    seenEdges.add(pairKey);

    validEdges.push({
      ...edge,
      weight: Number.isFinite(edge.weight) && edge.weight > 0 ? edge.weight : 1,
    });
  }

  return {
    nodes: Array.from(nodeMap.values()),
    edges: validEdges,
  };
}

/**
 * Returns the set of node IDs directly connected to `selectedId`.
 */
export function getConnectedNodeIds(
  selectedId: string | null,
  edges: GraphEdge[]
): Set<string> {
  const connected = new Set<string>();
  if (!selectedId) return connected;
  connected.add(selectedId);

  for (const edge of edges) {
    if (edge.sourceId === selectedId) connected.add(edge.targetId);
    if (edge.targetId === selectedId) connected.add(edge.sourceId);
  }
  return connected;
}

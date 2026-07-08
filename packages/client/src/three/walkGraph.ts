import type { Board } from "@mcm-catan/shared";
import { toWorld, WALK_SURFACE_Y } from "./boardGeometry";

export const TOWER_NODE_ID = "tower";

export interface WalkNode {
  id: string;
  x: number;
  y: number;
  z: number;
  kind: "vertex" | "tower";
}

export interface WalkGraph {
  nodes: Record<string, WalkNode>;
  adjacency: Record<string, string[]>;
}

function connect(adjacency: Record<string, string[]>, a: string, b: string) {
  (adjacency[a] ??= []).push(b);
  (adjacency[b] ??= []).push(a);
}

/**
 * The walkable graph a character can move through: every board vertex (settlement/road
 * intersection), plus a lookout tower standing on the center hex that doubles as the
 * in-world trigger for the tabletop map view.
 */
export function buildWalkGraph(board: Board): WalkGraph {
  const nodes: Record<string, WalkNode> = {};
  const adjacency: Record<string, string[]> = {};

  for (const vertex of Object.values(board.vertices)) {
    const [x, z] = toWorld(vertex.x, vertex.y);
    nodes[vertex.id] = { id: vertex.id, x, y: WALK_SURFACE_Y, z, kind: "vertex" };
  }
  for (const edge of Object.values(board.edges)) {
    connect(adjacency, edge.vertexIds[0], edge.vertexIds[1]);
  }

  const centerHex = board.hexes.find((h) => h.q === 0 && h.r === 0);
  if (centerHex) {
    const [tx, tz] = toWorld(centerHex.x, centerHex.y);
    nodes[TOWER_NODE_ID] = { id: TOWER_NODE_ID, x: tx, y: WALK_SURFACE_Y, z: tz, kind: "tower" };
    const centerVertices = Object.values(board.vertices).filter((v) =>
      v.hexIds.includes(centerHex.id),
    );
    for (const v of centerVertices) connect(adjacency, TOWER_NODE_ID, v.id);
  }

  return { nodes, adjacency };
}

/** Picks a spawn vertex on the board's outer edge, biased toward the given seat angle. */
export function findSpawnVertex(graph: WalkGraph, angle: number): string {
  const dir = { x: Math.cos(angle), z: Math.sin(angle) };
  let best: WalkNode | null = null;
  let bestScore = -Infinity;
  for (const node of Object.values(graph.nodes)) {
    if (node.kind !== "vertex") continue;
    const score = node.x * dir.x + node.z * dir.z;
    if (score > bestScore) {
      bestScore = score;
      best = node;
    }
  }
  return best?.id ?? Object.values(graph.nodes)[0]?.id ?? "";
}

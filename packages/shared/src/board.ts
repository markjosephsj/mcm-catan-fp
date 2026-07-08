import type { Board, BoardEdge, BoardVertex, HexTile, TileResource } from "./types.js";
import { createRng, shuffle } from "./rng.js";

const HEX_DIRECTIONS = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

const BOARD_RADIUS = 2;
const HEX_SIZE = 1;
const CORNER_PRECISION = 1000; // rounding factor so shared corners dedupe reliably

const RESOURCE_DECK: TileResource[] = [
  ...Array(4).fill("wood"),
  ...Array(4).fill("sheep"),
  ...Array(4).fill("wheat"),
  ...Array(3).fill("brick"),
  ...Array(3).fill("ore"),
  "desert",
];

const NUMBER_DECK = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];

export function axialToPixel(q: number, r: number): { x: number; y: number } {
  return {
    x: HEX_SIZE * Math.sqrt(3) * (q + r / 2),
    y: HEX_SIZE * 1.5 * r,
  };
}

export function hexCorners(cx: number, cy: number): { x: number; y: number }[] {
  const corners: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i - 30;
    const angleRad = (Math.PI / 180) * angleDeg;
    corners.push({
      x: Math.round((cx + HEX_SIZE * Math.cos(angleRad)) * CORNER_PRECISION) / CORNER_PRECISION,
      y: Math.round((cy + HEX_SIZE * Math.sin(angleRad)) * CORNER_PRECISION) / CORNER_PRECISION,
    });
  }
  return corners;
}

function cornerKey(x: number, y: number): string {
  return `${x.toFixed(3)}:${y.toFixed(3)}`;
}

function edgeKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

/** Generates the 19-tile axial hex layout with a shuffled resource/number distribution. */
export function generateBoard(seed: string): Board {
  const rng = createRng(seed);

  const coords: { q: number; r: number }[] = [];
  for (let q = -BOARD_RADIUS; q <= BOARD_RADIUS; q++) {
    for (let r = -BOARD_RADIUS; r <= BOARD_RADIUS; r++) {
      const s = -q - r;
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) <= BOARD_RADIUS) {
        coords.push({ q, r });
      }
    }
  }

  const resources = shuffle(RESOURCE_DECK, rng);

  let numbers = shuffle(NUMBER_DECK, rng);
  const coordKey = (q: number, r: number) => `${q},${r}`;
  const coordIndex = new Map(coords.map((c, i) => [coordKey(c.q, c.r), i]));

  const assignNumbers = (nums: number[]) => {
    const nonDesert = coords
      .map((c, i) => ({ c, i }))
      .filter(({ i }) => resources[i] !== "desert");
    const assigned = new Map<number, number>(); // coord index -> number
    nonDesert.forEach(({ i }, idx) => assigned.set(i, nums[idx]));
    return assigned;
  };

  const hasAdjacentRedConflict = (assigned: Map<number, number>) => {
    for (const [i, num] of assigned) {
      if (num !== 6 && num !== 8) continue;
      const { q, r } = coords[i];
      for (const dir of HEX_DIRECTIONS) {
        const neighborIdx = coordIndex.get(coordKey(q + dir.q, r + dir.r));
        if (neighborIdx === undefined) continue;
        const neighborNum = assigned.get(neighborIdx);
        if (neighborNum === 6 || neighborNum === 8) return true;
      }
    }
    return false;
  };

  let assigned = assignNumbers(numbers);
  for (let attempt = 0; attempt < 200 && hasAdjacentRedConflict(assigned); attempt++) {
    numbers = shuffle(NUMBER_DECK, rng);
    assigned = assignNumbers(numbers);
  }

  const hexes: HexTile[] = coords.map((c, i) => {
    const { x, y } = axialToPixel(c.q, c.r);
    const resource = resources[i];
    return {
      id: `hex_${c.q}_${c.r}`,
      q: c.q,
      r: c.r,
      x,
      y,
      resource,
      number: resource === "desert" ? null : assigned.get(i) ?? null,
      hasRobber: resource === "desert",
    };
  });

  const vertices: Record<string, BoardVertex> = {};
  const edges: Record<string, BoardEdge> = {};
  const cornerKeyToVertexId = new Map<string, string>();
  let vertexCounter = 0;

  for (const hex of hexes) {
    const corners = hexCorners(hex.x, hex.y);
    const vertexIdsForHex: string[] = [];

    for (const corner of corners) {
      const key = cornerKey(corner.x, corner.y);
      let vertexId = cornerKeyToVertexId.get(key);
      if (!vertexId) {
        vertexId = `v${vertexCounter++}`;
        cornerKeyToVertexId.set(key, vertexId);
        vertices[vertexId] = {
          id: vertexId,
          x: corner.x,
          y: corner.y,
          hexIds: [],
          adjacentVertexIds: [],
          edgeIds: [],
          building: null,
        };
      }
      vertices[vertexId].hexIds.push(hex.id);
      vertexIdsForHex.push(vertexId);
    }

    for (let i = 0; i < 6; i++) {
      const a = vertexIdsForHex[i];
      const b = vertexIdsForHex[(i + 1) % 6];
      const key = edgeKey(a, b);
      let edge = edges[key];
      if (!edge) {
        edge = { id: key, vertexIds: key.split("|") as [string, string], hexIds: [], road: null };
        edges[key] = edge;
      }
      if (!edge.hexIds.includes(hex.id)) edge.hexIds.push(hex.id);
      if (!vertices[a].adjacentVertexIds.includes(b)) vertices[a].adjacentVertexIds.push(b);
      if (!vertices[b].adjacentVertexIds.includes(a)) vertices[b].adjacentVertexIds.push(a);
      if (!vertices[a].edgeIds.includes(edge.id)) vertices[a].edgeIds.push(edge.id);
      if (!vertices[b].edgeIds.includes(edge.id)) vertices[b].edgeIds.push(edge.id);
    }
  }

  return { hexes, vertices, edges };
}

import type { WalkGraph } from "./walkGraph";

/** Breadth-first shortest path (board edges are all roughly equal length). Returns [] if unreachable. */
export function findWalkPath(graph: WalkGraph, startId: string, endId: string): string[] {
  if (startId === endId) return [startId];
  const visited = new Set<string>([startId]);
  const parent = new Map<string, string>();
  const queue: string[] = [startId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === endId) break;
    for (const neighbor of graph.adjacency[current] ?? []) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      parent.set(neighbor, current);
      queue.push(neighbor);
    }
  }

  if (!visited.has(endId)) return [];
  const path = [endId];
  let cursor = endId;
  while (cursor !== startId) {
    const prev = parent.get(cursor);
    if (!prev) return [];
    path.push(prev);
    cursor = prev;
  }
  return path.reverse();
}

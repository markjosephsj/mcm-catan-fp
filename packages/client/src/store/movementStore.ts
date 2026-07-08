import { create } from "zustand";
import { findWalkPath } from "../three/pathfinding";
import type { WalkGraph } from "../three/walkGraph";

interface MovementState {
  currentNodeId: string | null;
  /** Remaining nodes to walk through, in order; path[0] is the next stop. */
  path: string[];
  isWalking: boolean;
  spawn: (nodeId: string) => void;
  walkTo: (graph: WalkGraph, targetNodeId: string) => void;
  advance: () => void;
}

export const useMovementStore = create<MovementState>((set, get) => ({
  currentNodeId: null,
  path: [],
  isWalking: false,

  spawn: (nodeId) => set({ currentNodeId: nodeId, path: [], isWalking: false }),

  walkTo: (graph, targetNodeId) => {
    const { currentNodeId, isWalking } = get();
    if (isWalking || !currentNodeId || currentNodeId === targetNodeId) return;
    const path = findWalkPath(graph, currentNodeId, targetNodeId);
    if (path.length <= 1) return;
    set({ path: path.slice(1), isWalking: true });
  },

  advance: () => {
    const { path } = get();
    if (path.length === 0) return;
    const [next, ...rest] = path;
    set({ currentNodeId: next, path: rest, isWalking: rest.length > 0 });
  },
}));

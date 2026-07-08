import { useMemo } from "react";
import { useGameStore } from "../store/gameStore";
import { useMovementStore } from "../store/movementStore";
import { buildWalkGraph, TOWER_NODE_ID } from "../three/walkGraph";

export function DescendTowerButton() {
  const game = useGameStore((s) => s.game);
  const viewMode = useGameStore((s) => s.viewMode);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const walkTo = useMovementStore((s) => s.walkTo);

  const graph = useMemo(() => (game ? buildWalkGraph(game.board) : null), [game?.board]);

  if (viewMode !== "map" || !graph) return null;

  const baseVertexId = graph.adjacency[TOWER_NODE_ID]?.[0];

  return (
    <button
      className="mcm-button secondary"
      style={{ position: "fixed", top: 16, right: 16, pointerEvents: "auto" }}
      onClick={() => {
        setViewMode("first-person");
        if (baseVertexId) walkTo(graph, baseVertexId);
      }}
    >
      Descend Tower
    </button>
  );
}

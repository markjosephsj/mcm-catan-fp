import { GameState } from "@mcm-catan/shared";
import { useMemo, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useGameStore } from "../store/gameStore";
import { DECK_Y_OFFSET, toWorld } from "./boardGeometry";

function vertexIsFree(game: GameState, vertexId: string): boolean {
  return game.board.vertices[vertexId].building === null;
}

function distanceOk(game: GameState, vertexId: string): boolean {
  return game.board.vertices[vertexId].adjacentVertexIds.every(
    (id) => game.board.vertices[id].building === null,
  );
}

function VertexTarget({
  x,
  y,
  onSelect,
  hovered,
  setHovered,
}: {
  x: number;
  y: number;
  onSelect: () => void;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  const [wx, wz] = toWorld(x, y);
  return (
    <mesh
      position={[wx, DECK_Y_OFFSET + 0.05, wz]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[hovered ? 0.22 : 0.16, 16, 16]} />
      <meshStandardMaterial
        color="#d9a441"
        transparent
        opacity={hovered ? 0.95 : 0.65}
        emissive="#d9a441"
        emissiveIntensity={hovered ? 0.6 : 0.2}
      />
    </mesh>
  );
}

function EdgeTarget({
  from,
  to,
  onSelect,
  hovered,
  setHovered,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  onSelect: () => void;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  const [x1, z1] = toWorld(from.x, from.y);
  const [x2, z2] = toWorld(to.x, to.y);
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;
  const length = Math.hypot(x2 - x1, z2 - z1);
  const angle = Math.atan2(z2 - z1, x2 - x1);

  return (
    <mesh
      position={[midX, DECK_Y_OFFSET + 0.05, midZ]}
      rotation={[0, -angle, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[length * 0.86, hovered ? 0.22 : 0.16, hovered ? 0.3 : 0.22]} />
      <meshStandardMaterial
        color="#3f7d7c"
        transparent
        opacity={hovered ? 0.95 : 0.6}
        emissive="#3f7d7c"
        emissiveIntensity={hovered ? 0.6 : 0.2}
      />
    </mesh>
  );
}

export function InteractionLayer() {
  const game = useGameStore((s) => s.game);
  const buildMode = useGameStore((s) => s.buildMode);
  const placeSetupSettlement = useGameStore((s) => s.placeSetupSettlement);
  const placeSetupRoad = useGameStore((s) => s.placeSetupRoad);
  const buildSettlement = useGameStore((s) => s.buildSettlement);
  const buildRoad = useGameStore((s) => s.buildRoad);
  const buildCity = useGameStore((s) => s.buildCity);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const currentPlayerId = game ? game.players[game.currentPlayerIndex].id : null;

  const vertexTargets = useMemo(() => {
    if (!game) return [];
    if (game.phase === "setup" && game.setup.awaitingRoadForVertexId === null) {
      return Object.values(game.board.vertices).filter(
        (v) => vertexIsFree(game, v.id) && distanceOk(game, v.id),
      );
    }
    if (game.phase === "main" && buildMode === "settlement") {
      return Object.values(game.board.vertices).filter(
        (v) =>
          vertexIsFree(game, v.id) &&
          distanceOk(game, v.id) &&
          v.edgeIds.some((eId) => game.board.edges[eId].road?.playerId === currentPlayerId),
      );
    }
    if (game.phase === "main" && buildMode === "city") {
      return Object.values(game.board.vertices).filter(
        (v) => v.building?.playerId === currentPlayerId && v.building.type === "settlement",
      );
    }
    return [];
  }, [game, buildMode, currentPlayerId]);

  const edgeTargets = useMemo(() => {
    if (!game) return [];
    if (game.phase === "setup" && game.setup.awaitingRoadForVertexId !== null) {
      const vId = game.setup.awaitingRoadForVertexId;
      return Object.values(game.board.edges).filter(
        (e) => e.road === null && e.vertexIds.includes(vId),
      );
    }
    if (game.phase === "main" && buildMode === "road") {
      return Object.values(game.board.edges).filter((e) => {
        if (e.road !== null) return false;
        return e.vertexIds.some((vId) => {
          const vertex = game.board.vertices[vId];
          if (vertex.building?.playerId === currentPlayerId) return true;
          return vertex.edgeIds.some(
            (eId) => game.board.edges[eId].road?.playerId === currentPlayerId,
          );
        });
      });
    }
    return [];
  }, [game, buildMode, currentPlayerId]);

  if (!game) return null;

  return (
    <group>
      {vertexTargets.map((v) => (
        <VertexTarget
          key={v.id}
          x={v.x}
          y={v.y}
          hovered={hoveredId === v.id}
          setHovered={(hov) => setHoveredId(hov ? v.id : null)}
          onSelect={() => {
            if (game.phase === "setup") placeSetupSettlement(v.id);
            else if (buildMode === "settlement") buildSettlement(v.id);
            else if (buildMode === "city") buildCity(v.id);
          }}
        />
      ))}
      {edgeTargets.map((e) => {
        const [vA, vB] = e.vertexIds;
        return (
          <EdgeTarget
            key={e.id}
            from={game.board.vertices[vA]}
            to={game.board.vertices[vB]}
            hovered={hoveredId === e.id}
            setHovered={(hov) => setHoveredId(hov ? e.id : null)}
            onSelect={() => {
              if (game.phase === "setup") placeSetupRoad(e.id);
              else if (buildMode === "road") buildRoad(e.id);
            }}
          />
        );
      })}
    </group>
  );
}

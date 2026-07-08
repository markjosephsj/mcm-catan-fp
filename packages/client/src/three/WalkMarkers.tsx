import { useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useGameStore } from "../store/gameStore";
import { useMovementStore } from "../store/movementStore";
import { WALK_SURFACE_Y } from "./boardGeometry";
import { TOWER_NODE_ID, WalkGraph } from "./walkGraph";

const MARKER_Y = WALK_SURFACE_Y + 0.02;

function StoneMarker({
  x,
  z,
  isTower,
  hovered,
  onHover,
  onSelect,
}: {
  x: number;
  z: number;
  isTower: boolean;
  hovered: boolean;
  onHover: (v: boolean) => void;
  onSelect: () => void;
}) {
  const color = isTower ? "#c1611d" : "#e3caa5";
  return (
    <mesh
      position={[x, MARKER_Y, z]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      <circleGeometry args={[hovered || isTower ? 0.2 : 0.14, 16]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={hovered ? 0.95 : isTower ? 0.85 : 0.55}
        emissive={color}
        emissiveIntensity={hovered ? 0.5 : isTower ? 0.35 : 0.1}
      />
    </mesh>
  );
}

export function WalkMarkers({ graph }: { graph: WalkGraph | null }) {
  const game = useGameStore((s) => s.game);
  const buildMode = useGameStore((s) => s.buildMode);
  const viewMode = useGameStore((s) => s.viewMode);
  const currentNodeId = useMovementStore((s) => s.currentNodeId);
  const isWalking = useMovementStore((s) => s.isWalking);
  const walkTo = useMovementStore((s) => s.walkTo);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const canWalk =
    !!game && !!graph && game.phase === "main" && buildMode === "idle" && viewMode === "first-person";

  if (!canWalk || !graph) return null;

  return (
    <group>
      {Object.values(graph.nodes)
        .filter((n) => n.id !== currentNodeId)
        .map((n) => (
          <StoneMarker
            key={n.id}
            x={n.x}
            z={n.z}
            isTower={n.id === TOWER_NODE_ID}
            hovered={hoveredId === n.id}
            onHover={(v) => setHoveredId(v ? n.id : null)}
            onSelect={() => {
              if (!isWalking) walkTo(graph, n.id);
            }}
          />
        ))}
    </group>
  );
}

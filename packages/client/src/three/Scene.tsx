import { useMemo } from "react";
import { useGameStore } from "../store/gameStore";
import { CameraRig } from "./CameraRig";
import { HexTileMesh } from "./HexTileMesh";
import { InteractionLayer } from "./InteractionLayer";
import { CityMesh, RoadMesh, SettlementMesh } from "./PieceMeshes";
import { Table } from "./Table";

function Pieces() {
  const game = useGameStore((s) => s.game);
  const playerColor = useMemo(() => {
    const map = new Map<string, string>();
    game?.players.forEach((p) => map.set(p.id, p.color));
    return map;
  }, [game]);

  if (!game) return null;

  return (
    <group>
      {Object.values(game.board.vertices)
        .filter((v) => v.building !== null)
        .map((v) => {
          const color = playerColor.get(v.building!.playerId) ?? "#999";
          return v.building!.type === "city" ? (
            <CityMesh key={v.id} x={v.x} y={v.y} color={color} />
          ) : (
            <SettlementMesh key={v.id} x={v.x} y={v.y} color={color} />
          );
        })}
      {Object.values(game.board.edges)
        .filter((e) => e.road !== null)
        .map((e) => {
          const [a, b] = e.vertexIds;
          const color = playerColor.get(e.road!.playerId) ?? "#999";
          return (
            <RoadMesh
              key={e.id}
              from={game.board.vertices[a]}
              to={game.board.vertices[b]}
              color={color}
            />
          );
        })}
    </group>
  );
}

export function Scene() {
  const game = useGameStore((s) => s.game);
  const viewMode = useGameStore((s) => s.viewMode);

  const seatIndex = game ? game.players[game.currentPlayerIndex].seatIndex : 0;
  const totalSeats = game ? game.players.length : 4;

  return (
    <>
      <ambientLight intensity={0.55} color="#f2e9d8" />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.1}
        color="#fff3df"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 6, -4]} intensity={0.35} color="#c9d9e0" />

      <Table />
      {game?.board.hexes.map((hex) => (
        <HexTileMesh key={hex.id} hex={hex} />
      ))}
      <Pieces />
      <InteractionLayer />
      <CameraRig seatIndex={seatIndex} totalSeats={totalSeats} viewMode={viewMode} />
    </>
  );
}

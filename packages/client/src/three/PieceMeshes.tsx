import { DECK_Y_OFFSET as DECK_Y, toWorld } from "./boardGeometry";

/** A small Eichler-inspired A-frame house standing in for the classic settlement piece. */
export function SettlementMesh({
  x,
  y,
  color,
}: {
  x: number;
  y: number;
  color: string;
}) {
  const [wx, wz] = toWorld(x, y);
  return (
    <group position={[wx, DECK_Y, wz]}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[0.34, 0.28, 0.34]} />
        <meshStandardMaterial color="#f2e9d8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0, 0.26, 0.4, 3]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </group>
  );
}

/** A larger flat-roofed, post-and-beam structure standing in for the city piece. */
export function CityMesh({ x, y, color }: { x: number; y: number; color: string }) {
  const [wx, wz] = toWorld(x, y);
  return (
    <group position={[wx, DECK_Y, wz]}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.46, 0.4, 0.46]} />
        <meshStandardMaterial color="#e3caa5" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.6, 0.06, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.24, 0.2, 0.24]} />
        <meshStandardMaterial color="#f2e9d8" roughness={0.7} />
      </mesh>
    </group>
  );
}

/** A simple wooden beam road segment between two board-space points. */
export function RoadMesh({
  from,
  to,
  color,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
}) {
  const [x1, z1] = toWorld(from.x, from.y);
  const [x2, z2] = toWorld(to.x, to.y);
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;
  const length = Math.hypot(x2 - x1, z2 - z1);
  const angle = Math.atan2(z2 - z1, x2 - x1);

  return (
    <mesh position={[midX, DECK_Y + 0.06, midZ]} rotation={[0, -angle, 0]} castShadow>
      <boxGeometry args={[length * 0.86, 0.12, 0.18]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

import { toWorld, TOWER_PLATFORM_HEIGHT, WALK_SURFACE_Y } from "./boardGeometry";

/** A mid-century lookout tower standing on the center hex — walking up to it activates the map view. */
export function Tower({ centerX, centerY }: { centerX: number; centerY: number }) {
  const [wx, wz] = toWorld(centerX, centerY);
  const postHeight = TOWER_PLATFORM_HEIGHT;

  return (
    <group position={[wx, WALK_SURFACE_Y, wz]}>
      {[
        [0.35, 0.35],
        [-0.35, 0.35],
        [0.35, -0.35],
        [-0.35, -0.35],
      ].map(([dx, dz], i) => (
        <mesh key={i} position={[dx, postHeight / 2, dz]} castShadow>
          <boxGeometry args={[0.08, postHeight, 0.08]} />
          <meshStandardMaterial color="#6b4a35" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, postHeight, 0]} castShadow>
        <boxGeometry args={[1.0, 0.1, 1.0]} />
        <meshStandardMaterial color="#e3caa5" roughness={0.6} />
      </mesh>
      <mesh position={[0, postHeight + 0.32, 0]} castShadow>
        <cylinderGeometry args={[0, 0.62, 0.5, 4]} />
        <meshStandardMaterial color="#c1611d" roughness={0.55} />
      </mesh>
      <mesh position={[0, postHeight - 0.35, 0]}>
        <boxGeometry args={[0.06, postHeight - 0.3, 0.06]} />
        <meshStandardMaterial color="#3f7d7c" roughness={0.5} />
      </mesh>
    </group>
  );
}

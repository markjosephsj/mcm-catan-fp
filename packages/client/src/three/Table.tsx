import { BOARD_APPROX_RADIUS, TABLE_Y } from "./boardGeometry";

export function Table() {
  const radius = BOARD_APPROX_RADIUS + 2.6;
  return (
    <group>
      <mesh position={[0, TABLE_Y - 0.4, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.3, 0.8, 48]} />
        <meshStandardMaterial color="#6b4a35" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[radius + 0.35, radius + 0.55, TABLE_Y - 0.8, 48]} />
        <meshStandardMaterial color="#2b2621" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius + 8, 48]} />
        <meshStandardMaterial color="#e3caa5" roughness={0.95} />
      </mesh>
    </group>
  );
}

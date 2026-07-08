import { hexCorners, HexTile } from "@mcm-catan/shared";
import { useMemo } from "react";
import * as THREE from "three";
import { RESOURCE_COLORS } from "@mcm-catan/shared";
import { TABLE_Y, TILE_THICKNESS, toWorld } from "./boardGeometry";
import { getNumberTexture } from "./numberTexture";

function buildHexGeometry(hex: HexTile): THREE.ExtrudeGeometry {
  const corners = hexCorners(hex.x, hex.y).map(({ x, y }) => toWorld(x, y));
  const shape = new THREE.Shape();
  corners.forEach(([wx, wz], i) => {
    // shapeY = -worldZ so the post-rotation mapping lands corners at (worldX, worldZ).
    if (i === 0) shape.moveTo(wx, -wz);
    else shape.lineTo(wx, -wz);
  });
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: TILE_THICKNESS,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  geometry.translate(0, 0, -TILE_THICKNESS);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function HexTileMesh({ hex }: { hex: HexTile }) {
  const geometry = useMemo(() => buildHexGeometry(hex), [hex]);
  const color = RESOURCE_COLORS[hex.resource] ?? "#cccccc";
  const [wx, wz] = toWorld(hex.x, hex.y);
  const isHot = hex.number === 6 || hex.number === 8;
  const numberTexture = useMemo(
    () => (hex.number !== null ? getNumberTexture(hex.number, isHot) : null),
    [hex.number, isHot],
  );

  return (
    <group>
      <mesh geometry={geometry} position={[0, TABLE_Y, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={color} roughness={0.85} metalness={0.02} />
      </mesh>
      {hex.number !== null && numberTexture && (
        <group position={[wx, TABLE_Y + TILE_THICKNESS + 0.01, wz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.42, 24]} />
            <meshStandardMaterial color="#f2e9d8" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.5, 0.5]} />
            <meshBasicMaterial map={numberTexture} transparent />
          </mesh>
        </group>
      )}
      {hex.hasRobber && (
        <mesh position={[wx, TABLE_Y + TILE_THICKNESS + 0.35, wz]} castShadow>
          <coneGeometry args={[0.28, 0.7, 8]} />
          <meshStandardMaterial color="#2b2621" roughness={0.5} />
        </mesh>
      )}
    </group>
  );
}

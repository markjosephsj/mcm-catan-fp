import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef, type Ref } from "react";
import * as THREE from "three";
import { BOARD_APPROX_RADIUS, TABLE_Y, seatPosition } from "./boardGeometry";
import type { ViewMode } from "../store/gameStore";

interface OrbitControlsHandle {
  target: THREE.Vector3;
  update: () => void;
  getAzimuthalAngle: () => number;
  getPolarAngle: () => number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  enableZoom: boolean;
  enablePan: boolean;
  enableDamping: boolean;
  minDistance: number;
  maxDistance: number;
}

const LOOK_AROUND_AZIMUTH_RANGE = THREE.MathUtils.degToRad(55);
const LOOK_AROUND_POLAR_RANGE = THREE.MathUtils.degToRad(25);

export function CameraRig({
  seatIndex,
  totalSeats,
  viewMode,
}: {
  seatIndex: number;
  totalSeats: number;
  viewMode: ViewMode;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsHandle | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const target = new THREE.Vector3(0, TABLE_Y, 0);

    if (viewMode === "first-person") {
      const [x, y, z] = seatPosition(seatIndex, totalSeats);
      camera.position.set(x, y, z);
      controls.target.copy(target);
      controls.update();

      const theta = controls.getAzimuthalAngle();
      const phi = controls.getPolarAngle();
      controls.minAzimuthAngle = theta - LOOK_AROUND_AZIMUTH_RANGE;
      controls.maxAzimuthAngle = theta + LOOK_AROUND_AZIMUTH_RANGE;
      controls.minPolarAngle = Math.max(0, phi - LOOK_AROUND_POLAR_RANGE);
      controls.maxPolarAngle = Math.min(Math.PI / 2 + 0.1, phi + LOOK_AROUND_POLAR_RANGE);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enableDamping = true;
    } else {
      const mapHeight = BOARD_APPROX_RADIUS * 2.4;
      camera.position.set(0.01, mapHeight, 0.01);
      controls.target.copy(target);
      controls.update();

      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI / 2 - 0.05;
      controls.enableZoom = true;
      controls.minDistance = BOARD_APPROX_RADIUS * 1.1;
      controls.maxDistance = BOARD_APPROX_RADIUS * 3.2;
      controls.enablePan = false;
      controls.enableDamping = true;
    }
    controls.update();
  }, [viewMode, seatIndex, totalSeats, camera]);

  return (
    <OrbitControls
      // three-stdlib's OrbitControls type isn't structurally identical to our minimal
      // handle interface above; we only rely on the subset of members we declared.
      ref={controlsRef as Ref<never>}
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.5}
      zoomSpeed={0.6}
    />
  );
}

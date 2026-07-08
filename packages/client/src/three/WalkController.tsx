import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type Ref } from "react";
import * as THREE from "three";
import { BOARD_APPROX_RADIUS, TABLE_Y, WALK_SURFACE_Y, WALK_EYE_HEIGHT } from "./boardGeometry";
import { useGameStore } from "../store/gameStore";
import { useMovementStore } from "../store/movementStore";
import { findSpawnVertex, TOWER_NODE_ID, type WalkGraph } from "./walkGraph";

const WALK_SPEED = 1.5; // world units per second
const WALK_EYE_Y = WALK_SURFACE_Y + WALK_EYE_HEIGHT;

interface OrbitControlsHandle {
  target: THREE.Vector3;
  update: () => void;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  enableZoom: boolean;
  enablePan: boolean;
  enabled: boolean;
  minDistance: number;
  maxDistance: number;
}

export function WalkController({ graph, seatIndex }: { graph: WalkGraph | null; seatIndex: number }) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const facingDirRef = useRef(new THREE.Vector3(0, 0, -1));
  const prevNodeRef = useRef<string | null>(null);
  const wasWalkingRef = useRef(false);

  const viewMode = useGameStore((s) => s.viewMode);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const currentNodeId = useMovementStore((s) => s.currentNodeId);
  const path = useMovementStore((s) => s.path);
  const isWalking = useMovementStore((s) => s.isWalking);
  const spawn = useMovementStore((s) => s.spawn);
  const advance = useMovementStore((s) => s.advance);

  // Spawn the character once the board's walk graph is ready.
  useEffect(() => {
    if (graph && !currentNodeId) {
      spawn(findSpawnVertex(graph, (Math.PI / 2) + seatIndex * 0.001));
    }
  }, [graph, currentNodeId, seatIndex, spawn]);

  // Entering/leaving the tower diegetically toggles the tabletop map view.
  useEffect(() => {
    if (!currentNodeId) return;
    const prev = prevNodeRef.current;
    if (prev !== currentNodeId) {
      if (currentNodeId === TOWER_NODE_ID && viewMode !== "map") setViewMode("map");
      else if (prev === TOWER_NODE_ID && currentNodeId !== TOWER_NODE_ID && viewMode !== "first-person") {
        setViewMode("first-person");
      }
      prevNodeRef.current = currentNodeId;
    }
  }, [currentNodeId, viewMode, setViewMode]);

  // (Re)configure the camera whenever the view mode changes.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !graph || !currentNodeId) return;
    const node = graph.nodes[currentNodeId];
    if (!node) return;

    if (viewMode === "first-person") {
      camera.position.set(node.x, WALK_EYE_Y, node.z);
      const lookAt = camera.position.clone().addScaledVector(facingDirRef.current, 3);
      controls.target.copy(lookAt);
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = THREE.MathUtils.degToRad(55);
      controls.maxPolarAngle = THREE.MathUtils.degToRad(100);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enabled = !isWalking;
      // OrbitControls clamps camera-to-target distance to [minDistance,maxDistance] on every
      // update() regardless of enableZoom — reset the map view's zoom range or it keeps forcing
      // the camera far from the walking look-at target, fighting our per-frame position updates.
      controls.minDistance = 0;
      controls.maxDistance = Infinity;
    } else {
      const mapHeight = BOARD_APPROX_RADIUS * 2.4;
      camera.position.set(0.01, mapHeight, 0.01);
      controls.target.set(0, TABLE_Y, 0);
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI / 2 - 0.05;
      controls.enableZoom = true;
      controls.minDistance = BOARD_APPROX_RADIUS * 1.1;
      controls.maxDistance = BOARD_APPROX_RADIUS * 3.2;
      controls.enablePan = false;
      controls.enabled = true;
    }
    controls.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, graph]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !graph || viewMode !== "first-person") return;

    if (path.length > 0 && currentNodeId) {
      controls.enabled = false;
      wasWalkingRef.current = true;
      const targetNode = graph.nodes[path[0]];
      if (!targetNode) return;
      const targetPos = new THREE.Vector3(targetNode.x, WALK_EYE_Y, targetNode.z);
      const toTarget = targetPos.clone().sub(camera.position);
      toTarget.y = 0;
      const dist = toTarget.length();
      const step = WALK_SPEED * delta;
      if (dist <= step || dist < 1e-4) {
        camera.position.set(targetPos.x, WALK_EYE_Y, targetPos.z);
        advance();
      } else {
        const dir = toTarget.normalize();
        facingDirRef.current.copy(dir);
        camera.position.addScaledVector(dir, step);
        const lookAt = camera.position.clone().addScaledVector(dir, 3);
        controls.target.copy(lookAt);
      }
      controls.update();
    } else if (wasWalkingRef.current && !isWalking) {
      wasWalkingRef.current = false;
      controls.enabled = true;
      const lookAt = camera.position.clone().addScaledVector(facingDirRef.current, 3);
      controls.target.copy(lookAt);
      controls.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef as Ref<never>}
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.5}
      zoomSpeed={0.6}
    />
  );
}

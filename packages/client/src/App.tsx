import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { useGameStore } from "./store/gameStore";
import { Scene } from "./three/Scene";
import { Hud } from "./ui/Hud";
import { SetupPanel } from "./ui/SetupPanel";

export function App() {
  const game = useGameStore((s) => s.game);

  if (!game) return <SetupPanel />;

  return (
    <div className="app-canvas-wrap">
      <Canvas shadows camera={{ fov: 62, near: 0.1, far: 200 }}>
        <color attach="background" args={["#3a3128"]} />
        <fog attach="fog" args={["#3a3128", 18, 42]} />
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <Hud />
    </div>
  );
}

import { useGameStore } from "../store/gameStore";
import { BuildMenu } from "./BuildMenu";
import { DescendTowerButton } from "./DescendTowerButton";
import { ErrorToast } from "./ErrorToast";
import { PassDeviceOverlay } from "./PassDeviceOverlay";
import { ResourceHand } from "./ResourceHand";
import { TurnBanner } from "./TurnBanner";

export function Hud() {
  const revealed = useGameStore((s) => s.revealed);

  if (!revealed) return <PassDeviceOverlay />;

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none" }}>
      <TurnBanner />
      <DescendTowerButton />
      <ResourceHand />
      <BuildMenu />
      <ErrorToast />
    </div>
  );
}

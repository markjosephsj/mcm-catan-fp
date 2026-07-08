import { Resource, RESOURCE_COLORS } from "@mcm-catan/shared";
import { useGameStore } from "../store/gameStore";

const LABELS: Record<Resource, string> = {
  wood: "Wood",
  brick: "Brick",
  ore: "Ore",
  wheat: "Wheat",
  sheep: "Sheep",
};

export function ResourceHand() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;
  const player = game.players[game.currentPlayerIndex];

  return (
    <div
      className="mcm-panel"
      style={{
        position: "fixed",
        left: 16,
        bottom: 16,
        display: "flex",
        gap: 10,
        padding: "10px 14px",
        pointerEvents: "auto",
      }}
    >
      {(Object.keys(LABELS) as Resource[]).map((r) => (
        <div key={r} style={{ textAlign: "center", minWidth: 44 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              background: RESOURCE_COLORS[r],
              border: "2px solid var(--mcm-charcoal)",
              margin: "0 auto 4px",
            }}
          />
          <div style={{ fontWeight: 700, fontSize: "1.05rem", fontFamily: "var(--font-mono)" }}>
            {player.resources[r]}
          </div>
          <div style={{ fontSize: "0.6rem", opacity: 0.7 }}>{LABELS[r]}</div>
        </div>
      ))}
    </div>
  );
}

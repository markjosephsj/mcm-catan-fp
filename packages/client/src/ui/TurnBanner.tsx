import { useGameStore } from "../store/gameStore";

export function TurnBanner() {
  const game = useGameStore((s) => s.game);
  const buildMode = useGameStore((s) => s.buildMode);
  const viewMode = useGameStore((s) => s.viewMode);
  if (!game) return null;
  const player = game.players[game.currentPlayerIndex];

  let instruction = "";
  if (game.phase === "setup") {
    instruction =
      game.setup.awaitingRoadForVertexId === null
        ? "Tap a gold marker to place your settlement."
        : "Tap a teal marker to place your road.";
  } else if (game.phase === "main") {
    if (!game.turn.hasRolled) {
      instruction = "Roll the dice to begin your turn.";
    } else if (buildMode !== "idle") {
      instruction = "Tap a marker to build, or tap the button again to cancel.";
    } else if (viewMode === "map") {
      instruction = "Surveying the island from the tower.";
    } else {
      instruction = "Walk the stepping stones to explore, build, or visit the tower to view the map.";
    }
  }

  return (
    <div
      className="mcm-panel"
      style={{
        position: "fixed",
        top: 16,
        left: 16,
        padding: "10px 16px",
        pointerEvents: "none",
        maxWidth: 320,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: player.color,
            border: "2px solid var(--mcm-charcoal)",
          }}
        />
        <strong>{player.name}'s turn</strong>
      </div>
      <div style={{ fontSize: "0.8rem", opacity: 0.8 }}>{instruction}</div>
    </div>
  );
}

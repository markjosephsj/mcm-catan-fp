import { useGameStore } from "../store/gameStore";

export function PassDeviceOverlay() {
  const game = useGameStore((s) => s.game);
  const acknowledgeReveal = useGameStore((s) => s.acknowledgeReveal);
  if (!game) return null;

  const current = game.players[game.currentPlayerIndex];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--mcm-charcoal)",
      }}
    >
      <div className="mcm-panel" style={{ padding: "40px 48px", textAlign: "center", maxWidth: 380 }}>
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: current.color,
            border: "2px solid var(--mcm-charcoal)",
            margin: "0 auto 16px",
          }}
        />
        <h2 style={{ margin: "0 0 6px" }}>Pass the device to</h2>
        <p style={{ fontSize: "1.4rem", fontWeight: 700, margin: "0 0 22px" }}>{current.name}</p>
        <button className="mcm-button accent" onClick={acknowledgeReveal}>
          I'm {current.name} — show my seat
        </button>
      </div>
    </div>
  );
}

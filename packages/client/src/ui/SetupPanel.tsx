import { PLAYER_COLORS } from "@mcm-catan/shared";
import { useState } from "react";
import { useGameStore } from "../store/gameStore";

const COLOR_NAMES = ["Burnt Orange", "Teal", "Mustard", "Walnut"];

export function SetupPanel() {
  const startGame = useGameStore((s) => s.startGame);
  const [count, setCount] = useState(4);
  const [names, setNames] = useState(["Player 1", "Player 2", "Player 3", "Player 4"]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at 50% 20%, #4a4038 0%, var(--mcm-charcoal) 70%)",
      }}
    >
      <div className="mcm-panel" style={{ padding: "36px 42px", width: 420, maxWidth: "92vw" }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "1.6rem" }}>Case Study Isle</h1>
        <p style={{ margin: "0 0 22px", opacity: 0.75, fontSize: "0.9rem" }}>
          A Mid-Century Modern Catan — pass the device between turns.
        </p>

        <label style={{ display: "block", marginBottom: 8, fontSize: "0.85rem", fontWeight: 600 }}>
          Players
        </label>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              className="mcm-button"
              style={{ background: count === n ? "var(--mcm-burnt-orange)" : undefined, color: count === n ? "var(--mcm-cream)" : undefined, flex: 1 }}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          {names.slice(0, count).map((name, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: PLAYER_COLORS[i],
                  border: "2px solid var(--mcm-charcoal)",
                  flexShrink: 0,
                }}
                title={COLOR_NAMES[i]}
              />
              <input
                value={name}
                onChange={(e) => {
                  const next = [...names];
                  next[i] = e.target.value;
                  setNames(next);
                }}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "2px solid var(--mcm-charcoal)",
                  fontFamily: "var(--font-display)",
                }}
              />
            </div>
          ))}
        </div>

        <button
          className="mcm-button accent"
          style={{ width: "100%" }}
          onClick={() =>
            startGame(
              names.slice(0, count).map((name, i) => ({
                name: name.trim() || `Player ${i + 1}`,
                color: PLAYER_COLORS[i],
              })),
            )
          }
        >
          Start Game
        </button>
      </div>
    </div>
  );
}

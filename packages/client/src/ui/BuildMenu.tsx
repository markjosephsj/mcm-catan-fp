import { BUILD_COSTS } from "@mcm-catan/shared";
import { BuildMode, useGameStore } from "../store/gameStore";

function canAfford(resources: Record<string, number>, cost: Partial<Record<string, number>>) {
  return Object.entries(cost).every(([k, v]) => (resources[k] ?? 0) >= (v ?? 0));
}

export function BuildMenu() {
  const game = useGameStore((s) => s.game);
  const buildMode = useGameStore((s) => s.buildMode);
  const setBuildMode = useGameStore((s) => s.setBuildMode);
  const rollDice = useGameStore((s) => s.rollDice);
  const endTurn = useGameStore((s) => s.endTurn);

  if (!game || game.phase !== "main") return null;
  const player = game.players[game.currentPlayerIndex];

  const toggle = (mode: BuildMode) => setBuildMode(buildMode === mode ? "idle" : mode);

  return (
    <div
      className="mcm-panel"
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        gap: 10,
        padding: "12px 16px",
        alignItems: "center",
        pointerEvents: "auto",
      }}
    >
      {!game.turn.hasRolled ? (
        <button className="mcm-button accent" onClick={rollDice}>
          Roll Dice
        </button>
      ) : (
        <>
          {game.turn.diceRoll && (
            <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, minWidth: 54, textAlign: "center" }}>
              {game.turn.diceRoll[0]} + {game.turn.diceRoll[1]}
            </div>
          )}
          <button
            className="mcm-button secondary"
            disabled={player.roadsRemaining <= 0 || !canAfford(player.resources, BUILD_COSTS.road)}
            style={{ background: buildMode === "road" ? "var(--mcm-burnt-orange)" : undefined }}
            onClick={() => toggle("road")}
          >
            Road
          </button>
          <button
            className="mcm-button secondary"
            disabled={
              player.settlementsRemaining <= 0 || !canAfford(player.resources, BUILD_COSTS.settlement)
            }
            style={{ background: buildMode === "settlement" ? "var(--mcm-burnt-orange)" : undefined }}
            onClick={() => toggle("settlement")}
          >
            Settlement
          </button>
          <button
            className="mcm-button secondary"
            disabled={player.citiesRemaining <= 0 || !canAfford(player.resources, BUILD_COSTS.city)}
            style={{ background: buildMode === "city" ? "var(--mcm-burnt-orange)" : undefined }}
            onClick={() => toggle("city")}
          >
            City
          </button>
          <button className="mcm-button" onClick={endTurn}>
            End Turn
          </button>
        </>
      )}
    </div>
  );
}

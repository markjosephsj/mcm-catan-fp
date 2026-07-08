import { useGameStore } from "../store/gameStore";

export function ViewToggleButton() {
  const viewMode = useGameStore((s) => s.viewMode);
  const setViewMode = useGameStore((s) => s.setViewMode);

  return (
    <button
      className="mcm-button secondary"
      style={{ position: "fixed", top: 16, right: 16, pointerEvents: "auto" }}
      onClick={() => setViewMode(viewMode === "first-person" ? "map" : "first-person")}
    >
      {viewMode === "first-person" ? "View Map" : "Return to Seat"}
    </button>
  );
}

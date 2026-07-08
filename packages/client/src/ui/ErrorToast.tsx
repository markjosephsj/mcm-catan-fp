import { useEffect } from "react";
import { useGameStore } from "../store/gameStore";

export function ErrorToast() {
  const errorMessage = useGameStore((s) => s.errorMessage);
  const clearError = useGameStore((s) => s.clearError);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(clearError, 2600);
    return () => clearTimeout(t);
  }, [errorMessage, clearError]);

  if (!errorMessage) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: "translateX(-50%)",
        background: "var(--mcm-terracotta)",
        color: "var(--mcm-cream)",
        border: "2px solid var(--mcm-charcoal)",
        borderRadius: 12,
        padding: "8px 16px",
        fontSize: "0.85rem",
        fontWeight: 600,
        pointerEvents: "none",
      }}
    >
      {errorMessage}
    </div>
  );
}

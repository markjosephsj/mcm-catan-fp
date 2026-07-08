import { createGame, GameState, reduce } from "@mcm-catan/shared";
import { create } from "zustand";

export type ViewMode = "first-person" | "map";
export type BuildMode = "idle" | "settlement" | "road" | "city";

export interface PlayerConfig {
  name: string;
  color: string;
}

interface GameStore {
  game: GameState | null;
  viewMode: ViewMode;
  buildMode: BuildMode;
  revealed: boolean;
  lastActivePlayerId: string | null;
  errorMessage: string | null;

  startGame: (players: PlayerConfig[]) => void;
  rollDice: () => void;
  setBuildMode: (mode: BuildMode) => void;
  placeSetupSettlement: (vertexId: string) => void;
  placeSetupRoad: (edgeId: string) => void;
  buildSettlement: (vertexId: string) => void;
  buildRoad: (edgeId: string) => void;
  buildCity: (vertexId: string) => void;
  endTurn: () => void;
  setViewMode: (mode: ViewMode) => void;
  acknowledgeReveal: () => void;
  clearError: () => void;
}

export function getActivePlayerId(game: GameState): string {
  return game.players[game.currentPlayerIndex].id;
}

function applyResult(
  set: (partial: Partial<GameStore>) => void,
  get: () => GameStore,
  result: ReturnType<typeof reduce>,
) {
  if (!result.ok) {
    set({ errorMessage: result.error });
    return;
  }
  const prevActive = get().lastActivePlayerId;
  const nextActive = getActivePlayerId(result.state);
  set({
    game: result.state,
    errorMessage: null,
    lastActivePlayerId: nextActive,
    revealed: prevActive === nextActive ? get().revealed : false,
    buildMode: "idle",
  });
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: null,
  viewMode: "first-person",
  buildMode: "idle",
  revealed: false,
  lastActivePlayerId: null,
  errorMessage: null,

  startGame: (players) => {
    const game = createGame(players);
    set({
      game,
      viewMode: "first-person",
      buildMode: "idle",
      revealed: false,
      lastActivePlayerId: getActivePlayerId(game),
      errorMessage: null,
    });
  },

  rollDice: () => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(set, get, reduce(game, { type: "ROLL_DICE", playerId: current.id }));
  },

  setBuildMode: (mode) => set({ buildMode: mode }),

  placeSetupSettlement: (vertexId) => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(
      set,
      get,
      reduce(game, { type: "PLACE_SETUP_SETTLEMENT", playerId: current.id, vertexId }),
    );
  },

  placeSetupRoad: (edgeId) => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(set, get, reduce(game, { type: "PLACE_SETUP_ROAD", playerId: current.id, edgeId }));
  },

  buildSettlement: (vertexId) => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(
      set,
      get,
      reduce(game, { type: "BUILD_SETTLEMENT", playerId: current.id, vertexId }),
    );
  },

  buildRoad: (edgeId) => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(set, get, reduce(game, { type: "BUILD_ROAD", playerId: current.id, edgeId }));
  },

  buildCity: (vertexId) => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(set, get, reduce(game, { type: "BUILD_CITY", playerId: current.id, vertexId }));
  },

  endTurn: () => {
    const { game } = get();
    if (!game) return;
    const current = game.players[game.currentPlayerIndex];
    applyResult(set, get, reduce(game, { type: "END_TURN", playerId: current.id }));
  },

  setViewMode: (mode) => set({ viewMode: mode }),
  acknowledgeReveal: () => set({ revealed: true }),
  clearError: () => set({ errorMessage: null }),
}));

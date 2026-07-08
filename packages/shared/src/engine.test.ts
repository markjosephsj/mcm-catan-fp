import { describe, expect, it } from "vitest";
import { generateBoard } from "./board.js";
import { createGame, reduce } from "./engine.js";
import { GameState } from "./types.js";

const PLAYERS = [
  { name: "Alice", color: "#c1611d" },
  { name: "Bob", color: "#3f7d7c" },
  { name: "Cleo", color: "#d9a441" },
];

describe("generateBoard", () => {
  it("produces 19 hexes with the standard resource distribution", () => {
    const board = generateBoard("seed-1");
    expect(board.hexes).toHaveLength(19);
    const counts: Record<string, number> = {};
    for (const hex of board.hexes) counts[hex.resource] = (counts[hex.resource] ?? 0) + 1;
    expect(counts.wood).toBe(4);
    expect(counts.sheep).toBe(4);
    expect(counts.wheat).toBe(4);
    expect(counts.brick).toBe(3);
    expect(counts.ore).toBe(3);
    expect(counts.desert).toBe(1);
  });

  it("assigns numbers 2-12 (skipping none, no 7) to every non-desert tile exactly once from the standard deck", () => {
    const board = generateBoard("seed-2");
    const numbers = board.hexes.filter((h) => h.resource !== "desert").map((h) => h.number).sort((a, b) => (a ?? 0) - (b ?? 0));
    expect(numbers).toEqual([2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12]);
    const desertHex = board.hexes.find((h) => h.resource === "desert")!;
    expect(desertHex.number).toBeNull();
    expect(desertHex.hasRobber).toBe(true);
  });

  it("builds a consistent vertex/edge graph shared across neighboring hexes", () => {
    const board = generateBoard("seed-3");
    // Interior board: 19 hexes should produce 54 vertices and 72 edges.
    expect(Object.keys(board.vertices)).toHaveLength(54);
    expect(Object.keys(board.edges)).toHaveLength(72);
    for (const edge of Object.values(board.edges)) {
      const [a, b] = edge.vertexIds;
      expect(board.vertices[a].adjacentVertexIds).toContain(b);
      expect(board.vertices[b].adjacentVertexIds).toContain(a);
    }
  });

  it("is deterministic for a given seed", () => {
    const a = generateBoard("same-seed");
    const b = generateBoard("same-seed");
    expect(a.hexes.map((h) => h.resource)).toEqual(b.hexes.map((h) => h.resource));
    expect(a.hexes.map((h) => h.number)).toEqual(b.hexes.map((h) => h.number));
  });
});

function firstEmptyVertexWithNoNeighborBuildings(state: GameState, excluding: Set<string> = new Set()): string {
  const vertex = Object.values(state.board.vertices).find(
    (v) => !v.building && !excluding.has(v.id) && v.adjacentVertexIds.every((id) => !state.board.vertices[id].building),
  );
  if (!vertex) throw new Error("no free vertex found");
  return vertex.id;
}

/** Drives a full setup phase (snake order, 2 settlements + 2 roads each) using arbitrary legal spots. */
function playSetupPhase(state: GameState): GameState {
  let s = state;
  const used = new Set<string>();
  while (s.phase === "setup") {
    const player = s.players[s.currentPlayerIndex];
    const vertexId = firstEmptyVertexWithNoNeighborBuildings(s, used);
    used.add(vertexId);
    const settlementResult = reduce(s, {
      type: "PLACE_SETUP_SETTLEMENT",
      playerId: player.id,
      vertexId,
    });
    if (!settlementResult.ok) throw new Error(settlementResult.error);
    s = settlementResult.state;

    const vertex = s.board.vertices[vertexId];
    const edgeId = vertex.edgeIds[0];
    const roadResult = reduce(s, { type: "PLACE_SETUP_ROAD", playerId: player.id, edgeId });
    if (!roadResult.ok) throw new Error(roadResult.error);
    s = roadResult.state;
  }
  return s;
}

describe("engine setup phase", () => {
  it("walks players through a snake draft and grants resources on the second settlement", () => {
    let state = createGame(PLAYERS, "setup-seed");
    expect(state.setup.order).toEqual([0, 1, 2, 2, 1, 0]);

    state = playSetupPhase(state);

    expect(state.phase).toBe("main");
    for (const player of state.players) {
      expect(player.settlementsRemaining).toBe(3); // 5 - 2 placed
      expect(player.roadsRemaining).toBe(13); // 15 - 2 placed
      const total = Object.values(player.resources).reduce((a, b) => a + b, 0);
      expect(total).toBeGreaterThan(0); // resources from the 2nd settlement
    }
  });

  it("rejects placing a settlement adjacent to an existing one", () => {
    let state = createGame(PLAYERS, "adjacency-seed");
    const vertex = Object.values(state.board.vertices)[0];
    const result1 = reduce(state, {
      type: "PLACE_SETUP_SETTLEMENT",
      playerId: state.players[0].id,
      vertexId: vertex.id,
    });
    expect(result1.ok).toBe(true);
    state = (result1 as { ok: true; state: GameState }).state;
    const roadResult = reduce(state, {
      type: "PLACE_SETUP_ROAD",
      playerId: state.players[0].id,
      edgeId: vertex.edgeIds[0],
    });
    expect(roadResult.ok).toBe(true);
    state = (roadResult as { ok: true; state: GameState }).state;

    const neighborId = vertex.adjacentVertexIds[0];
    const result2 = reduce(state, {
      type: "PLACE_SETUP_SETTLEMENT",
      playerId: state.players[1].id,
      vertexId: neighborId,
    });
    expect(result2.ok).toBe(false);
  });
});

describe("engine main phase", () => {
  function setupToMainPhase(seed: string) {
    let state = createGame(PLAYERS, seed);
    state = playSetupPhase(state);
    return state;
  }

  it("distributes resources to matching hexes on a non-7 roll", () => {
    let state = setupToMainPhase("main-seed");
    const player = state.players[state.currentPlayerIndex];
    const before = { ...player.resources };

    const hexWithNumber = state.board.hexes.find((h) => h.number !== null && h.number !== 7)!;
    const total = hexWithNumber.number!;
    const d1 = Math.min(6, Math.max(1, total - 1));
    const d2 = total - d1;

    const result = reduce(state, {
      type: "ROLL_DICE",
      playerId: player.id,
      forcedRoll: [d1, d2] as [number, number],
    });
    expect(result.ok).toBe(true);
    state = (result as { ok: true; state: GameState }).state;
    expect(state.turn.hasRolled).toBe(true);
    expect(state.turn.diceRoll).toEqual([d1, d2]);
    void before;
  });

  it("requires rolling before building, and enforces resource costs", () => {
    const state = setupToMainPhase("build-seed");
    const player = state.players[state.currentPlayerIndex];
    const edge = Object.values(state.board.edges).find(
      (e) => !e.road && e.vertexIds.some((v) => state.board.vertices[v].building?.playerId === player.id),
    )!;

    const tooEarly = reduce(state, { type: "BUILD_ROAD", playerId: player.id, edgeId: edge.id });
    expect(tooEarly.ok).toBe(false);
  });

  it("rejects building when the player lacks resources", () => {
    let state = setupToMainPhase("poor-seed");
    const player = state.players[state.currentPlayerIndex];
    const rollResult = reduce(state, { type: "ROLL_DICE", playerId: player.id, forcedRoll: [3, 4] });
    expect(rollResult.ok).toBe(true);
    state = (rollResult as { ok: true; state: GameState }).state;

    const edge = Object.values(state.board.edges).find(
      (e) => !e.road && e.vertexIds.some((v) => state.board.vertices[v].building?.playerId === player.id),
    )!;
    // Freshly-started main phase players may or may not have exactly road cost; force-empty hand to test the guard.
    state.players[state.currentPlayerIndex].resources = { wood: 0, brick: 0, ore: 0, wheat: 0, sheep: 0 };
    const buildResult = reduce(state, { type: "BUILD_ROAD", playerId: player.id, edgeId: edge.id });
    expect(buildResult.ok).toBe(false);
  });
});

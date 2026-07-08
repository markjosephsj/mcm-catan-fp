import { generateBoard } from "./board.js";
import {
  ActionResult,
  BUILD_COSTS,
  GameAction,
  GameState,
  Player,
  Resource,
  ResourceHand,
  STARTING_PIECES,
} from "./types.js";

const RESOURCE_KEYS: Resource[] = ["wood", "brick", "ore", "wheat", "sheep"];

function emptyHand(): ResourceHand {
  return { wood: 0, brick: 0, ore: 0, wheat: 0, sheep: 0 };
}

function canAfford(hand: ResourceHand, cost: Partial<ResourceHand>): boolean {
  return RESOURCE_KEYS.every((r) => hand[r] >= (cost[r] ?? 0));
}

function pay(hand: ResourceHand, cost: Partial<ResourceHand>): ResourceHand {
  const next = { ...hand };
  for (const r of RESOURCE_KEYS) next[r] -= cost[r] ?? 0;
  return next;
}

function fail(error: string): ActionResult {
  return { ok: false, error };
}

export function createGame(players: { name: string; color: string }[], seed?: string): GameState {
  if (players.length < 2 || players.length > 4) {
    throw new Error("Catan supports 2-4 players");
  }
  const board = generateBoard(seed ?? String(Date.now()));
  const builtPlayers: Player[] = players.map((p, i) => ({
    id: `p${i}`,
    name: p.name,
    color: p.color,
    seatIndex: i,
    resources: emptyHand(),
    roadsRemaining: STARTING_PIECES.roads,
    settlementsRemaining: STARTING_PIECES.settlements,
    citiesRemaining: STARTING_PIECES.cities,
  }));
  const order = [
    ...builtPlayers.map((_, i) => i),
    ...builtPlayers.map((_, i) => i).reverse(),
  ];
  return {
    phase: "setup",
    players: builtPlayers,
    board,
    currentPlayerIndex: order[0],
    setup: { order, step: 0, awaitingRoadForVertexId: null },
    turn: { hasRolled: false, diceRoll: null },
    winnerId: null,
    log: [`Game started with ${builtPlayers.length} players.`],
  };
}

function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

function isEdgeConnectedToPlayer(state: GameState, edgeId: string, playerId: string): boolean {
  const edge = state.board.edges[edgeId];
  return edge.vertexIds.some((vId) => {
    const vertex = state.board.vertices[vId];
    if (vertex.building?.playerId === playerId) return true;
    return vertex.edgeIds.some((eId) => state.board.edges[eId].road?.playerId === playerId);
  });
}

function distanceRuleSatisfied(state: GameState, vertexId: string): boolean {
  const vertex = state.board.vertices[vertexId];
  return vertex.adjacentVertexIds.every((vId) => state.board.vertices[vId].building === null);
}

export function reduce(state: GameState, action: GameAction): ActionResult {
  const next: GameState = structuredClone(state);

  switch (action.type) {
    case "START_GAME": {
      return { ok: true, state: createGame(action.players, action.seed) };
    }

    case "PLACE_SETUP_SETTLEMENT": {
      if (next.phase !== "setup") return fail("Not in setup phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's setup turn");
      if (next.setup.awaitingRoadForVertexId !== null) return fail("Must place the setup road first");
      const vertex = next.board.vertices[action.vertexId];
      if (!vertex) return fail("Unknown vertex");
      if (vertex.building !== null) return fail("Vertex already occupied");
      if (!distanceRuleSatisfied(next, action.vertexId)) return fail("Too close to another settlement");

      vertex.building = { playerId: current.id, type: "settlement" };
      current.settlementsRemaining -= 1;
      next.setup.awaitingRoadForVertexId = action.vertexId;
      next.log.push(`${current.name} placed a setup settlement.`);
      return { ok: true, state: next };
    }

    case "PLACE_SETUP_ROAD": {
      if (next.phase !== "setup") return fail("Not in setup phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's setup turn");
      const awaitingVertexId = next.setup.awaitingRoadForVertexId;
      if (awaitingVertexId === null) return fail("Place the setup settlement first");
      const edge = next.board.edges[action.edgeId];
      if (!edge) return fail("Unknown edge");
      if (edge.road !== null) return fail("Edge already has a road");
      if (!edge.vertexIds.includes(awaitingVertexId)) {
        return fail("Setup road must touch the settlement just placed");
      }

      edge.road = { playerId: current.id };
      current.roadsRemaining -= 1;

      const isSecondPass = next.setup.step >= next.players.length;
      if (isSecondPass) {
        const vertex = next.board.vertices[awaitingVertexId];
        for (const hexId of vertex.hexIds) {
          const hex = next.board.hexes.find((h) => h.id === hexId);
          if (hex && hex.resource !== "desert") {
            current.resources[hex.resource] += 1;
          }
        }
      }

      next.setup.awaitingRoadForVertexId = null;
      next.log.push(`${current.name} placed a setup road.`);
      next.setup.step += 1;

      if (next.setup.step >= next.setup.order.length) {
        next.phase = "main";
        next.currentPlayerIndex = next.setup.order[0];
        next.turn = { hasRolled: false, diceRoll: null };
        next.log.push("Setup complete. Main game begins.");
      } else {
        next.currentPlayerIndex = next.setup.order[next.setup.step];
      }
      return { ok: true, state: next };
    }

    case "ROLL_DICE": {
      if (next.phase !== "main") return fail("Not in main phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's turn");
      if (next.turn.hasRolled) return fail("Already rolled this turn");

      const roll: [number, number] = action.forcedRoll ?? [
        1 + Math.floor(Math.random() * 6),
        1 + Math.floor(Math.random() * 6),
      ];
      const total = roll[0] + roll[1];
      next.turn = { hasRolled: true, diceRoll: roll };
      next.log.push(`${current.name} rolled ${total} (${roll[0]}+${roll[1]}).`);

      if (total === 7) {
        next.log.push("Rolled a 7 — robber movement is not yet implemented in this build.");
      } else {
        for (const hex of next.board.hexes) {
          if (hex.number !== total || hex.hasRobber || hex.resource === "desert") continue;
          for (const vertex of Object.values(next.board.vertices)) {
            if (!vertex.hexIds.includes(hex.id) || !vertex.building) continue;
            const amount = vertex.building.type === "city" ? 2 : 1;
            const player = next.players.find((p) => p.id === vertex.building!.playerId)!;
            player.resources[hex.resource] += amount;
          }
        }
      }
      return { ok: true, state: next };
    }

    case "BUILD_ROAD": {
      if (next.phase !== "main") return fail("Not in main phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's turn");
      if (!next.turn.hasRolled) return fail("Roll the dice before building");
      const edge = next.board.edges[action.edgeId];
      if (!edge) return fail("Unknown edge");
      if (edge.road !== null) return fail("Edge already has a road");
      if (current.roadsRemaining <= 0) return fail("No roads remaining");
      if (!canAfford(current.resources, BUILD_COSTS.road)) return fail("Not enough resources");
      if (!isEdgeConnectedToPlayer(next, action.edgeId, current.id)) {
        return fail("Road must connect to your existing roads or settlements");
      }

      current.resources = pay(current.resources, BUILD_COSTS.road);
      current.roadsRemaining -= 1;
      edge.road = { playerId: current.id };
      next.log.push(`${current.name} built a road.`);
      return { ok: true, state: next };
    }

    case "BUILD_SETTLEMENT": {
      if (next.phase !== "main") return fail("Not in main phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's turn");
      if (!next.turn.hasRolled) return fail("Roll the dice before building");
      const vertex = next.board.vertices[action.vertexId];
      if (!vertex) return fail("Unknown vertex");
      if (vertex.building !== null) return fail("Vertex already occupied");
      if (current.settlementsRemaining <= 0) return fail("No settlements remaining");
      if (!canAfford(current.resources, BUILD_COSTS.settlement)) return fail("Not enough resources");
      if (!distanceRuleSatisfied(next, action.vertexId)) return fail("Too close to another settlement");
      const connected = vertex.edgeIds.some(
        (eId) => next.board.edges[eId].road?.playerId === current.id,
      );
      if (!connected) return fail("Settlement must connect to one of your roads");

      current.resources = pay(current.resources, BUILD_COSTS.settlement);
      current.settlementsRemaining -= 1;
      vertex.building = { playerId: current.id, type: "settlement" };
      next.log.push(`${current.name} built a settlement.`);
      return { ok: true, state: next };
    }

    case "BUILD_CITY": {
      if (next.phase !== "main") return fail("Not in main phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's turn");
      if (!next.turn.hasRolled) return fail("Roll the dice before building");
      const vertex = next.board.vertices[action.vertexId];
      if (!vertex) return fail("Unknown vertex");
      if (!vertex.building || vertex.building.playerId !== current.id || vertex.building.type !== "settlement") {
        return fail("You must upgrade your own settlement");
      }
      if (current.citiesRemaining <= 0) return fail("No cities remaining");
      if (!canAfford(current.resources, BUILD_COSTS.city)) return fail("Not enough resources");

      current.resources = pay(current.resources, BUILD_COSTS.city);
      current.citiesRemaining -= 1;
      current.settlementsRemaining += 1;
      vertex.building = { playerId: current.id, type: "city" };
      next.log.push(`${current.name} upgraded a settlement to a city.`);
      return { ok: true, state: next };
    }

    case "END_TURN": {
      if (next.phase !== "main") return fail("Not in main phase");
      const current = getCurrentPlayer(next);
      if (current.id !== action.playerId) return fail("Not this player's turn");
      if (!next.turn.hasRolled) return fail("Roll the dice before ending your turn");

      next.currentPlayerIndex = (next.currentPlayerIndex + 1) % next.players.length;
      next.turn = { hasRolled: false, diceRoll: null };
      next.log.push(`${current.name} ended their turn.`);
      return { ok: true, state: next };
    }

    default:
      return fail("Unknown action");
  }
}

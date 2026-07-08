export type Resource = "wood" | "brick" | "ore" | "wheat" | "sheep";
export type TileResource = Resource | "desert";

export interface AxialCoord {
  q: number;
  r: number;
}

export interface HexTile {
  id: string;
  q: number;
  r: number;
  /** Pixel-space center, in "board units" (hex circumradius = 1). */
  x: number;
  y: number;
  resource: TileResource;
  /** Dice total (2-12) that produces resources here, or null for desert. */
  number: number | null;
  hasRobber: boolean;
}

export interface BoardVertex {
  id: string;
  x: number;
  y: number;
  hexIds: string[];
  /** Other vertex ids directly connected by an edge. */
  adjacentVertexIds: string[];
  /** Edge ids touching this vertex. */
  edgeIds: string[];
  building: { playerId: string; type: "settlement" | "city" } | null;
}

export interface BoardEdge {
  id: string;
  vertexIds: [string, string];
  hexIds: string[];
  road: { playerId: string } | null;
}

export interface Board {
  hexes: HexTile[];
  vertices: Record<string, BoardVertex>;
  edges: Record<string, BoardEdge>;
}

export type ResourceHand = Record<Resource, number>;

export interface Player {
  id: string;
  name: string;
  /** MCM palette color key, see @mcm-catan/shared/palette */
  color: string;
  seatIndex: number;
  resources: ResourceHand;
  roadsRemaining: number;
  settlementsRemaining: number;
  citiesRemaining: number;
}

export type GamePhase = "setup" | "main" | "gameover";

export interface SetupState {
  /** Player index turn order for the setup snake (e.g. [0,1,2,3,3,2,1,0]). */
  order: number[];
  step: number;
  awaitingRoadForVertexId: string | null;
}

export interface TurnState {
  hasRolled: boolean;
  diceRoll: [number, number] | null;
}

export interface GameState {
  phase: GamePhase;
  players: Player[];
  board: Board;
  currentPlayerIndex: number;
  setup: SetupState;
  turn: TurnState;
  winnerId: string | null;
  log: string[];
}

export type GameAction =
  | { type: "START_GAME"; players: { name: string; color: string }[]; seed?: string }
  | { type: "PLACE_SETUP_SETTLEMENT"; playerId: string; vertexId: string }
  | { type: "PLACE_SETUP_ROAD"; playerId: string; edgeId: string }
  | { type: "ROLL_DICE"; playerId: string; forcedRoll?: [number, number] }
  | { type: "BUILD_ROAD"; playerId: string; edgeId: string }
  | { type: "BUILD_SETTLEMENT"; playerId: string; vertexId: string }
  | { type: "BUILD_CITY"; playerId: string; vertexId: string }
  | { type: "END_TURN"; playerId: string };

export type ActionResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

export const BUILD_COSTS: Record<"road" | "settlement" | "city", Partial<ResourceHand>> = {
  road: { wood: 1, brick: 1 },
  settlement: { wood: 1, brick: 1, wheat: 1, sheep: 1 },
  city: { wheat: 2, ore: 3 },
};

export const STARTING_PIECES = {
  roads: 15,
  settlements: 5,
  cities: 4,
};

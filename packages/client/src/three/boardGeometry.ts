/** Board-unit -> world-unit scale (board unit = hex circumradius of 1). */
export const SCALE = 1.6;
export const TABLE_Y = 0.9;
export const TILE_THICKNESS = 0.35;
export const DECK_Y_OFFSET = TABLE_Y + TILE_THICKNESS + 0.02;
export const BOARD_APPROX_RADIUS = 4.5 * SCALE;

/** The walking surface is the top of the hex tiles — the character stands directly on the board. */
export const WALK_SURFACE_Y = TABLE_Y + TILE_THICKNESS;
/** Eye height of the shrunk-down walking figure, tiny relative to the giant tabletop board. */
export const WALK_EYE_HEIGHT = 0.42;
export const TOWER_PLATFORM_HEIGHT = 2.6;

/** Converts a shared-engine board-space (x,y) point into a three.js world (x,z) pair, y=0 plane. */
export function toWorld(x: number, y: number): [number, number] {
  return [x * SCALE, y * SCALE];
}

/** Seats are spread evenly around the table; seat 0 sits at the "south" side. */
export function seatAngle(seatIndex: number, totalSeats: number): number {
  const step = (Math.PI * 2) / totalSeats;
  return Math.PI / 2 + seatIndex * step;
}

/**
 * Mid-Century Modern palette, referenced by both the shared engine (default
 * player color assignment) and the client (3D materials + UI theme).
 */
export const MCM_PALETTE = {
  cream: "#f2e9d8",
  walnut: "#6b4a35",
  charcoal: "#2b2621",
  avocado: "#7d8c5c",
  burntOrange: "#c1611d",
  mustard: "#d9a441",
  teal: "#3f7d7c",
  terracotta: "#b45a3c",
  slate: "#5a6b73",
  sand: "#e3caa5",
} as const;

export const RESOURCE_COLORS: Record<string, string> = {
  wood: MCM_PALETTE.avocado,
  brick: MCM_PALETTE.terracotta,
  ore: MCM_PALETTE.slate,
  wheat: MCM_PALETTE.mustard,
  sheep: MCM_PALETTE.sand,
  desert: "#d8c9a8",
};

/** Player seat colors, chosen to read distinctly against the resource palette. */
export const PLAYER_COLORS = [
  MCM_PALETTE.burntOrange,
  MCM_PALETTE.teal,
  MCM_PALETTE.mustard,
  MCM_PALETTE.walnut,
];

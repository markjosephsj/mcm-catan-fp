# Case Study Isle — A Mid-Century Modern Catan

A Catan-style board game set in a Mid-Century Modern design era (Eames,
Eichler), played as a **tiny character walking around a giant tabletop
diorama** of the board instead of the usual top-down view. Tap a stepping
stone to walk along the roads and settlements; walk up to the lookout tower
on the center hex to survey the whole island from above.

## Status: vertical-slice prototype

This build proves out the distinctive parts of the concept end-to-end:

- Procedurally generated 19-hex board with the standard Catan resource/number
  distribution, rendered with an Eames/Eichler-inspired palette and simplified
  geometric pieces (settlements = small A-frame houses, cities = flat-roofed
  post-and-beam structures, roads = wooden beams).
- A first-person character, shrunk down to walk on top of the giant board.
  Tap-to-walk movement is constrained to the road/vertex graph (pathfound via
  BFS) so you're always standing somewhere meaningful. Walking up to the
  lookout tower on the center hex diegetically triggers a top-down "map view"
  for planning expansion; a "Descend Tower" button walks you back down.
- Local hotseat play for 2-4 players on one device, with a "pass the device"
  privacy screen between turns.
- Core rules: setup phase (snake-order settlement + road placement with
  starting resources), dice roll + resource distribution, building
  roads/settlements/cities with real resource costs and adjacency/connectivity
  rules.

**Not yet implemented** (intentionally out of scope for this milestone):
robber movement / discarding on a 7, development cards, trading (player-player
or with the bank/ports), longest road & largest army, and win-condition
tracking.

## Architecture

This is a pnpm workspace with two packages:

- `packages/shared` — the Catan rules engine: board generation, game state
  types, and a **pure, serializable reducer** (`reduce(state, action)`) with
  no rendering or transport code. It's deterministic and seedable
  (`createGame(players, seed)`), which is what makes it possible to run the
  exact same rules engine locally (as in this build) or authoritatively on a
  server later.
- `packages/client` — a React + `react-three-fiber` app. A zustand store
  (`gameStore`) wraps the shared reducer; a second store (`movementStore`)
  tracks the walking character's position along a client-only walk graph
  (board vertices + a tower node, see `three/walkGraph.ts`) and drives the
  camera between the first-person and map views; an HTML overlay handles the
  hand, build menu, dice, and turn banner.

### Why this stack, and the path to real multiplayer

The client is a plain browser app (no native wrapper), so it runs on iOS
Safari today with no App Store friction. The engine package deliberately
knows nothing about rendering or networking — `reduce()` takes a state and an
action and returns a new state or an error, and both state and actions are
plain serializable JSON. That means a future multiplayer server can import
`@mcm-catan/shared`, run the identical reducer as the authority, and
broadcast state diffs to clients over WebSockets — without rewriting any game
logic. The local hotseat mode in this build is effectively a "loopback
transport" standing in for that future network transport.

## Development

```bash
pnpm install
pnpm dev      # starts the client dev server (Vite)
pnpm test     # runs the shared engine's unit tests (Vitest)
```

## Project layout

```
packages/
  shared/   # rules engine (board generation, game state, reducer)
  client/   # React + react-three-fiber game client
```

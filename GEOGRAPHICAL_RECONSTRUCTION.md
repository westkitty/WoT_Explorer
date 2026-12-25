# GEOGRAPHICAL RECONSTRUCTION

Implemented in [`src/data/atlas.ts`](file:///Users/andrew/WoT/src/data/atlas.ts) and [`src/engine/scenes/AtlasScene.ts`](file:///Users/andrew/WoT/src/engine/scenes/AtlasScene.ts).

## Breaking Terrain Morph
`AtlasScene` precomputes two heightfields across a 72×72 grid (40×40 on Low quality):
- **Pre-Breaking (`breakingBlend = 0`)**: Broad, unified Second Age landmass; Paaran Disen lies at the heartland (`uncertaintyRadius: 0.22`).
- **Post-Breaking (`breakingBlend = 1`)**: Raises the Spine of the World, Mountains of Mist, and Dragonmount while carving the Sea of Storms and Aryth Ocean coastline with smooth Gaussian falloff.

## Temporal State Synchronization
Every location beacon queries its era-matching `AtlasLocationState` so destroyed or Blight-consumed polities (e.g., Manetheren after Trolloc Wars, Malkier in `third-age-eve`) visually dim and update their condition rather than remaining falsely active. Poorly documented regions (Shara, Seanchan, Paaran Disen) render translucent purple uncertainty rings.

# GEOGRAPHICAL RECONSTRUCTION

## Coordinate Conventions
Implemented in [`src/data/cartography.ts`](file:///Users/andrew/WoT/src/data/cartography.ts) as a project-local normalized coordinate system:
- `X ∈ [-1, 1]`: West (Aryth Ocean) to East (Spine of the World, Aiel Waste, Shara).
- `Z ∈ [-1, 1]`: North (Mountains of Dhoom, Great Blight) to South (Sea of Storms).

## Shared Source of Truth
`AtlasScene.ts` and `PalimpsestScene.ts` both consume `MOUNTAIN_RANGES`, `RIVER_SYSTEMS`, `BIOME_REGIONS`, `POLITICAL_TERRITORIES`, and `CARTOGRAPHIC_REVELATIONS` from `cartography.ts`:
- Post-Breaking elevation is computed from `MOUNTAIN_RANGES` polylines and `RIVER_SYSTEMS` channel carving.
- Pre-Breaking geography (`breakingBlend = 0`) uses an explicitly reconstructed, uncertain unified landmass (`Class B/D`) rather than claiming canonical pre-Breaking coastlines.
- Biome vertex colors distinguish the Great Blight, Aiel Waste, Two Rivers basin, and highland stone.

## Reconstruction Uncertainty
- Shara (`uncertaintyRadius: 0.28`), V’saine/Paaran Disen (`0.22`), and the Seanchan sea frontier (`0.14`) display translucent purple uncertainty rings in the Atlas when the Uncertainty layer is enabled.

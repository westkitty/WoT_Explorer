# WHEEL OF TIME — PROJECT BIBLE

## 1. Architecture
The application is organized into strictly separated, data-driven subsystems under `src/`:
- **Types & Contracts** (`src/types/domain.ts`): Defines the five Knowledge Classifications (`A`–`E`), seven Spatial Scales (`1`–`7`), historical entity/event/scene/speculative contracts, and quality presets.
- **Authoritative Data** (`src/data/`): Immutable (`Object.freeze`) canonical datasets (`sources.ts`, `ages.ts`, `atlas.ts`, `characters.ts`, `artifacts.ts`, `palimpsests.ts`, `onePower.ts`, `journeys.ts`) alongside explicitly isolated speculative generators (`speculative.ts`).
- **State & Pattern Engine** (`src/state/`):
  - `WorldStateManager.ts`: Single authoritative store separating `canonical`, `speculative`, and `alternate` world contexts.
  - `PatternEngine.ts`: 4-stage progressive "Follow a Thread" graph traversal.
  - `DiscoveryJournal.ts`: `localStorage`-backed persistence (fail-safe) separating Canon (`A`–`C`) from Speculative (`D`–`E`) discoveries.
- **Three.js Engine** (`src/engine/`):
  - `RendererManager.ts`, `CameraController.ts`, `LivingWorldSystem.ts`, `SceneDirector.ts`, `utils/disposal.ts`.
  - Six shared scenes (`CosmologyScene`, `AtlasScene`, `PalimpsestScene`, `OnePowerScene`, `MetaphysicalScene`, `ArtifactScene`) mounted and disposed cleanly by `SceneDirector`.
- **Procedural Audio** (`src/audio/AudioEngine.ts`): Pure Web Audio API modal synthesizer and filtered-noise ambience.
- **Diegetic UI** (`src/ui/ObservatoryUI.ts`, `src/styles/observatory.css`): Top instrument bar, collapsible contextual inspector drawer, bottom temporal/mode dock, guided journey banner, and modals.

## 2. Historical Interpretation & Canonical Boundaries
- Every claim, location state, character thread, artifact, and speculative scenario carries an explicit Knowledge Classification (`A` Established Canon, `B` Supported Interpretation, `C` Uncertain/Disputed, `D` Speculative Reconstruction, `E` Alternate Pattern).
- Television adaptations are treated as a separate continuity and excluded from novel canon.
- Undocumented Ages (5, 6, 7) and post-Dragon's Peace Fourth Age futures are never assigned invented canonical names or durations.

## 3. Protected Invariants
1. Canonical data arrays are frozen and never mutated by Alternate Pattern or Speculative Turning modes.
2. Atlas location conditions agree with the active `eraId` (e.g., Malkier is `prosperous` in `hawkwing`, `blight-consumed` in `third-age-eve`).
3. Offline single-file bundle (`wheel_of_time_echoes_of_the_pattern.html`) makes zero external network requests.
4. `SceneDirector` disposes geometries, materials, textures, and listeners on scene transitions.

## 4. Known Limitations & Continuation Instructions
- All 3D architecture, terrain, and artifacts are procedurally constructed in Three.js without external `.glb` photogrammetry assets.
- Audio uses procedural Web Audio synthesis rather than recorded orchestral stems.
- To extend: add new `PalimpsestSite` entries in `src/data/palimpsests.ts` or new `ArchitecturalFamily` builders in `src/engine/scenes/PalimpsestScene.ts`, then run `npm run typecheck && npm test && npm run build`.

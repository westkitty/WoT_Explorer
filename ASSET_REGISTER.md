# ASSET & DEPENDENCY REGISTER

All runtime assets are 100% procedural or bundled inline—zero external CDNs, fonts, textures, or copyrighted TV/audio assets are used.

| Asset / Dependency | Version / Type | License | Provenance |
| --- | --- | --- | --- |
| `three` | `0.172.0` | MIT | npm registry (`three`) — bundled inline via Vite |
| `@types/three` | `0.172.0` | MIT | npm registry (devDependency) |
| `vite` | `^6.0.0` | MIT | npm registry (devDependency) |
| `vite-plugin-singlefile` | `^2.0.3` | MIT | npm registry (devDependency) |
| `typescript` | `^5.7.0` | Apache-2.0 | npm registry (devDependency) |
| `vitest` | `^3.0.0` | MIT | npm registry (devDependency) |
| Procedural Stone Canvas Texture | `createProceduralStoneTexture` | Original | Generated at runtime in `src/engine/utils/disposal.ts` |
| Procedural 3D Artifacts (9) | Three.js Primitives | Original | Constructed in `src/engine/scenes/ArtifactScene.ts` |
| Procedural Web Audio Motifs | Web Audio API | Original | Synthesized in `src/audio/AudioEngine.ts` |

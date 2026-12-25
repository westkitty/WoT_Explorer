# PERFORMANCE REPORT

## Measurement Conditions
- **Device / OS**: Apple Silicon macOS (darwin)
- **Browser**: Google Chrome (Headless with native GPU WebGL enabled)
- **Scene / Sequence**: Measured after cycling across Atlas, Palimpsest, One Power, Metaphysical, Artifact, and Cosmology scenes in `scripts/verify_runtime.mjs`
- **Quality Preset**: `low` (after switching from `medium` in scenario 26)

## Measured Runtime Metrics
- **Frame Rate**: `61 FPS`
- **Frame Time**: `16.6 ms`
- **Draw Calls**: `40`
- **Triangles**: `10,824`
- **Active Geometries**: `40` (bounded; no leak across repeated scene switching)
- **Active Textures**: `6`
- **Bundle Size**: `702.15 kB` (`184.20 kB` gzip) self-contained single-file HTML (`wheel_of_time_echoes_of_the_pattern.html`).

## Optimization Techniques Applied
- `InstancedMesh` for autonomous inhabitants, trees, and Age of Legends hover-craft in `LivingWorldSystem.ts`.
- Recursive `disposeObject3D` on every scene unmount and palimpsest era switch.
- Adaptive `pixelRatio`, shadow toggle, and particle/inhabitant density scaling across `low`, `medium`, and `high` quality presets.
- Frame delta clamping (`<= 0.05s`) in `SceneDirector.ts`.

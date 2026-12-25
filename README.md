# THE WHEEL OF TIME — ECHOES OF THE PATTERN
**An Observatory of Ages Remembered, Forgotten and Yet to Come**

An interactive, self-contained Three.js cosmological and historical observatory exploring Robert Jordan’s *The Wheel of Time*—from the Great Wheel and the Age of Legends to the Breaking of the World, Manetheren and the Two Rivers, the fourteen principal novels, Tarmon Gai’don, the Fourth Age, and clearly classified speculative Turnings beyond the written story.

## Quick Start (Offline Release)
Open [`wheel_of_time_echoes_of_the_pattern.html`](file:///Users/andrew/WoT/wheel_of_time_echoes_of_the_pattern.html) directly in any modern WebGL-capable browser. Zero network connection, CDN, or external API is required.

## Development & Build
```bash
npm install
npm run typecheck
npm test
npm run build
```

- `npm run build` typechecks with `tsc --noEmit`, bundles all Three.js, TypeScript, and CSS assets into a single offline HTML file via `vite-plugin-singlefile`, and outputs `wheel_of_time_echoes_of_the_pattern.html`.
- `node scripts/verify_runtime.mjs` runs the automated Playwright browser QA suite against the built offline artifact with external network requests blocked.

## Key Features
- **Cosmological Observatory**: 3D 7-spoked Great Wheel, receding Turning rings, woven Pattern filaments, and interactive **Follow a Thread**.
- **Historical Atlas & Breaking Morph**: Interactive continental terrain morphing between reconstructed pre-Breaking and post-Breaking geography, era-synchronized location states, and uncertain outer horizons (Seanchan, Shara).
- **Historical Palimpsest**: Multi-era 3D environments for Paaran Disen (Age of Legends → Bore → Collapse → Breaking), Manetheren / Two Rivers, Malkier, Tar Valon, Rhuidean (reverse-chronology), and Dragonmount / World Worth Saving / Shayol Ghul.
- **One Power Observatory**: 3D saidin/saidar dual-stream visualization, Cleansing of saidin comparison, Weave Laboratory, and Knowledge-Collapse Systems Model.
- **Metaphysical Realms**: Distinct non-interchangeable systems for Tel’aran’rhiod, The Ways (Ogier & Machin Shin), and Portal Stones.
- **Artifact Lineage Engine**: 9 inspectable 3D artifacts with hotspots and Age-2 Origin vs. Age-3 Interpretation comparison.
- **Noncanonical Expansion**: 5 Unwritten Ages scenarios, Alternate Pattern Laboratory (with immutable canon), and deterministic **Infinite Turnings Engine** with side-by-side Turning comparison.
- **Accessibility**: Keyboard orbit/navigation, Quality presets (`low` / `medium` / `high`), `prefers-reduced-motion`, dedicated **Migraine Mode**, and procedural Web Audio with independent volume controls.

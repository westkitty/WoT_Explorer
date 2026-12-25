# REFERENCE INTELLIGENCE

Summary of cartographic, architectural, and historical findings translated into [`src/data/cartography.ts`](file:///Users/andrew/WoT/src/data/cartography.ts), [`src/engine/scenes/AtlasScene.ts`](file:///Users/andrew/WoT/src/engine/scenes/AtlasScene.ts), and [`src/engine/scenes/PalimpsestScene.ts`](file:///Users/andrew/WoT/src/engine/scenes/PalimpsestScene.ts).

## Highest-Value Discoveries & Corrections
1. **V’saine (Collam Daan & Sharom) vs. Paaran Disen (Hall of Servants)**: Primary and companion sources place the Collam Daan university (sweeping silver and blue domes) and the 1,000-foot floating white metallic Sharom in **V’saine**, whereas **Paaran Disen** was the global capital housing the Hall of Servants. Updated `atlas.ts` and `palimpsests.ts` to reflect this distinction accurately.
2. **River & Mountain Coherence**: Extracted the Westlands hydrographic and orogenic backbone—*Spine of the World*, *Mountains of Mist*, *Mountains of Dhoom*, *Dragonmount*, *River Erinin* (splitting into *Alindrelle* and *Osendrelle* around Tar Valon), *River Arinelle*, *Taren (Tarendrelle)*, and *White River (Manetherendrelle)*—into `cartography.ts` as the single geographical source of truth.
3. **Landmark Silhouettes**:
   - **Tar Valon**: Teardrop island encircled by dual Erinin channels, 6 Ogier marble bridges, ivory White Tower, and distant Dragonmount on the western horizon.
   - **Rhuidean**: Tall, slender shimmering glass-walled towers encircling the Glass Columns and Avendesora.
   - **Malkier**: Seven fortified towers overlooking northern lakes beneath the Mountains of Dhoom.
   - **Manetheren / Two Rivers**: Mountains of Mist backdrop + Taren/White River valley framing both Manetheren’s citadel and later Emond’s Field cottages over buried marble foundations.

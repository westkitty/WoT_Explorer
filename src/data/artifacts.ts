import { ArtifactRecord } from '../types/domain';

export const ARTIFACTS: readonly ArtifactRecord[] = Object.freeze([
  {
    id: 'callandor',
    name: 'Callandor (The Sword That Is Not a Sword)',
    category: 'sa-angreal',
    modelType: 'callandor',
    age2Understanding:
      'A crystal sa’angreal for saidin crafted during the War of Power, deliberately lacking a safety buffer and uniquely amplifying the True Power as well.',
    age3Understanding:
      'Revered in Tear as a mythic crystal sword in the Heart of the Stone—proof of the Dragon Reborn’s prophecy, feared by High Lords who forbade channeling.',
    materialNotes: 'Translucent, razor-edged crystalline lattice that never dulls or chips.',
    ownershipLineage: ['Age of Legends Makers', 'Stone of Tear Ward', 'Rand al’Thor', 'Moiraine / Rand / Nynaeve at Shayol Ghul'],
    associatedLocations: ['tear', 'shayol-ghul'],
    functionalExplanation: 'Amplifies saidin and True Power; requires two women linked with the male wielder to safely anchor.',
    historicalConsequence: 'Essential to sealing the Bore cleanly in A Memory of Light.',
    classification: 'A',
    uncertaintyNote: 'Exact creator identity in the War of Power is unrecorded.',
    sourceIds: ['tdr', 'tpod', 'amol', 'comp'],
    hotspots: [
      { id: 'blade', label: 'Crystal Matrix', position: [0, 0.7, 0], detail: 'Stores and amplifies immense flows of saidin without a buffer.', classification: 'A' },
      { id: 'hilt', label: 'Unbuffered Conduit', position: [0, -0.5, 0], detail: 'Amplifies the Dark One’s True Power—a flaw turned into a trap for Moridin.', classification: 'A' },
    ],
  },
  {
    id: 'choedan-kal',
    name: 'The Choedan Kal & Access Keys',
    category: 'sa-angreal',
    modelType: 'choedan-kal',
    age2Understanding:
      'Two colossal twin sa’angreal statues (male and female) built late in the War of Power to overpower the Shadow, operated remotely via miniature access keys.',
    age3Understanding:
      'Half-buried giant stone hands on Tremalking and Cairhien—regarded by locals as inexplicable ancient monuments until Rand and the Forsaken recognized their true purpose.',
    materialNotes: 'Pale stone-like composite impervious to ordinary weathering; access keys resemble small ivory-like figurines holding spheres.',
    ownershipLineage: ['Age of Legends War Council', 'Rhuidean Vault', 'Rand al’Thor & Nynaeve al’Meara'],
    associatedLocations: ['cairhien', 'rhuidean', 'dragonmount'],
    functionalExplanation: 'Capable of channeling enough One Power to shatter the world—or cleanse saidin itself.',
    historicalConsequence: 'Used to cleanse saidin at Shadar Logoth; female key melted in the effort, male key destroyed on Dragonmount.',
    classification: 'A',
    uncertaintyNote: 'None.',
    sourceIds: ['tgh', 'tsr', 'wh', 'tgs'],
    hotspots: [
      { id: 'sphere', label: 'Orbital Resonance Sphere', position: [0, 0.6, 0.25], detail: 'Links the handheld access key to the colossal buried statue miles away.', classification: 'A' },
      { id: 'base', label: 'Sundered Pedestal', position: [0, -0.7, 0], detail: 'Destroyed on Dragonmount when Rand chose life over annihilation.', classification: 'A' },
    ],
  },
  {
    id: 'horn-of-valere',
    name: 'The Horn of Valere',
    category: 'relic',
    modelType: 'horn-of-valere',
    age2Understanding:
      'Already ancient and legendary even during the Age of Legends—possibly predating the Second Age itself.',
    age3Understanding:
      'A mythical golden hunting horn sought by generations of Hunters for the Horn, inscribed "The Grave is no bar to my call."',
    materialNotes: 'Tarnished-resistant gold-toned metal with Old Tongue engraving.',
    ownershipLineage: ['Unknown Origin', 'Eye of the World', 'Mat Cauthon', 'Olver at Merrilor'],
    associatedLocations: ['falme-seanchan', 'tar-valon'],
    functionalExplanation: 'Summons the Heroes of the Horn from Tel’aran’rhiod to fight for the Light (or whoever sounds it).',
    historicalConsequence: 'Turned the tide at Falme and at the Field of Merrilor.',
    classification: 'A',
    uncertaintyNote: 'Its origin predates surviving Second Age records (Classification C).',
    sourceIds: ['eotw', 'tgh', 'amol', 'comp'],
    hotspots: [
      { id: 'inscription', label: 'Old Tongue Inscription', position: [0.3, 0.2, 0.2], detail: '"Tia mi aven Moridin isainde vadin" — The grave is no bar to my call.', classification: 'A' },
      { id: 'bell', label: 'Resonance Bell', position: [-0.4, 0.0, 0], detail: 'Sounding it binds the blower until death.', classification: 'A' },
    ],
  },
  {
    id: 'cuendillar-seal',
    name: 'Seals on the Dark One’s Prison',
    category: 'seal',
    modelType: 'seal',
    age2Understanding:
      'Seven focal discs of cuendillar forged by Lews Therin Telamon and the Hundred Companions to patch the Bore at Shayol Ghul.',
    age3Understanding:
      'Discovered across the world as mysterious black-and-white discs (Flame of Tar Valon / Dragon’s Fang) whose origin and weakening were fiercely debated.',
    materialNotes: 'Cuendillar (Heartstone): absorbs any force applied to it and grows stronger—except where eroded by the Dark One’s touch.',
    ownershipLineage: ['Hundred Companions', 'Eye of the World / Rhuidean / Tear', 'Logain Ablar'],
    associatedLocations: ['shayol-ghul', 'tear', 'rhuidean'],
    functionalExplanation: 'Anchored the imperfect patch on the Bore until broken at the precise moment in Tarmon Gai’don.',
    historicalConsequence: 'Breaking the remaining seals allowed Rand to weave a true, seamless seal.',
    classification: 'A',
    uncertaintyNote: 'None.',
    sourceIds: ['eotw', 'tsr', 'amol'],
    hotspots: [
      { id: 'disk', label: 'Ancient Symbol of the Aes Sedai', position: [0, 0, 0.15], detail: 'United white/black emblem later split into the Flame of Tar Valon and Dragon’s Fang.', classification: 'A' },
    ],
  },
  {
    id: 'bowl-of-winds',
    name: 'The Bowl of the Winds',
    category: 'ter-angreal',
    modelType: 'bowl-of-winds',
    age2Understanding:
      'A meteorological ter’angreal used by climate-control teams in the Age of Legends to maintain balanced global weather.',
    age3Understanding:
      'Discovered in an Ebou Dar storeroom among forgotten "useless" trinkets; neither Aes Sedai nor Windfinders initially knew its full scale.',
    materialNotes: 'White porcelain-like ceramic etched with delicate cloud-and-wave reliefs.',
    ownershipLineage: ['Age of Legends Weather Office', 'Kin Storeroom (Ebou Dar)', 'Sea Folk Windfinders'],
    associatedLocations: ['caemlyn'],
    functionalExplanation: 'Stabilizes atmospheric currents across an entire hemisphere when operated by a circle.',
    historicalConsequence: 'Ended the Dark One’s unnatural endless summer before Tarmon Gai’don.',
    classification: 'A',
    uncertaintyNote: 'None.',
    sourceIds: ['acos', 'tpod'],
    hotspots: [
      { id: 'rim', label: 'Atmospheric Resonance Rim', position: [0.45, 0.2, 0], detail: 'Amplifies Windfinder weaves across thousands of miles.', classification: 'A' },
    ],
  },
  {
    id: 'adam',
    name: 'The a’dam',
    category: 'ter-angreal',
    modelType: 'adam',
    age2Understanding:
      'Did not exist in the Age of Legends. Invented in Seanchan during the Consolidation by Deain, an Aes Sedai.',
    age3Understanding:
      'Central instrument of Seanchan imperial power, turning channelers into collared damane—built upon a tragic misunderstanding of linking.',
    materialNotes: 'Segmented silvery metal collar and bracelet joined by a flexible metallic leash.',
    ownershipLineage: ['Deain (Seanchan)', 'Seanchan Empire'],
    associatedLocations: ['falme-seanchan'],
    functionalExplanation: 'Forces an involuntary, asymmetrical link between sul’dam and damane.',
    historicalConsequence: 'Reveals that sul’dam themselves can learn to channel, threatening Seanchan’s foundational myth.',
    classification: 'A',
    uncertaintyNote: 'None.',
    sourceIds: ['tgh', 'bwb', 'comp'],
    hotspots: [
      { id: 'collar', label: 'Forced Link Collar', position: [0, 0.35, 0], detail: 'Forces involuntary linking—a capability unknown in the Age of Legends.', classification: 'A' },
    ],
  },
  {
    id: 'redstone-doorway',
    name: 'Twisted Redstone Doorway',
    category: 'ter-angreal',
    modelType: 'redstone-doorway',
    age2Understanding:
      'One of two ancient gateways connecting the waking world to the realms of the Aelfinn and Eelfinn.',
    age3Understanding:
      'Kept locked in the Stone of Tear and Rhuidean; regarded as perilous curiosities whose exact rules were half-forgotten.',
    materialNotes: 'Deep red, slightly warm stone carved in a non-Euclidean twisted arch.',
    ownershipLineage: ['Tear / Rhuidean', 'Tower of Ghenjei'],
    associatedLocations: ['tear', 'rhuidean'],
    functionalExplanation: 'Grants three true answers (Tear) or three wishes at a price (Rhuidean) from non-human inhabitants.',
    historicalConsequence: 'Shaped Mat Cauthon’s military memories, Rand’s strategy, and Moiraine’s disappearance and rescue.',
    classification: 'A',
    uncertaintyNote: 'Origins of the Aelfinn and Eelfinn themselves remain mysterious (Classification C).',
    sourceIds: ['tsr', 'tfoh', 'tom'],
    hotspots: [
      { id: 'arch', label: 'Twisted Threshold', position: [0, 0.6, 0], detail: 'Bends spatial geometry into an alien realm.', classification: 'A' },
    ],
  },
  {
    id: 'dream-ring',
    name: 'Twisted Stone Dream Ring',
    category: 'ter-angreal',
    modelType: 'dream-ring',
    age2Understanding:
      'A personal research tool for entering Tel’aran’rhiod without innate Dreamer talent.',
    age3Understanding:
      'Classified by the White Tower as an unpredictable curiosity until Egwene and the Wise Ones mastered its use.',
    materialNotes: 'Mottled stone Möbius-like twisted ring.',
    ownershipLineage: ['White Tower', 'Egwene al’Vere'],
    associatedLocations: ['tar-valon'],
    functionalExplanation: 'Projects the sleeper’s consciousness into the World of Dreams.',
    historicalConsequence: 'Enabled intelligence gathering and the defeat of Mesaana in Tel’aran’rhiod.',
    classification: 'A',
    uncertaintyNote: 'None.',
    sourceIds: ['tdr', 'tom'],
    hotspots: [
      { id: 'twist', label: 'Continuous Loop', position: [0.3, 0.1, 0], detail: 'Allows entry into Tel’aran’rhiod regardless of channeling strength.', classification: 'A' },
    ],
  },
  {
    id: 'standing-flow-relic',
    name: 'Unidentified Age-2 Standing Flow Conduit',
    category: 'relic',
    modelType: 'standing-flow',
    age2Understanding:
      'An ordinary civic relay node from Paaran Disen’s public power grid, allowing non-channelers to operate jo-cars and domestic lighting.',
    age3Understanding:
      'Dug from a riverbank and displayed by a Third Age collector as a "warding charm of unknown sorcery."',
    materialNotes: 'Luminous pale alloy with microscopic interwoven channels.',
    ownershipLineage: ['Paaran Disen Public Works', 'Unknown Third Age Ruin', 'Cairhienin Collector'],
    associatedLocations: ['paaran-disen', 'cairhien'],
    functionalExplanation: 'Demonstrates how everyday Age of Legends infrastructure becomes incomprehensible "magic" after knowledge collapse.',
    historicalConsequence: 'Key exhibit in Signature Experience 06: Knowledge Becomes Magic.',
    classification: 'D',
    uncertaintyNote: 'Illustrative Age-2 civic artifact grounded in canon descriptions of standing flows (BWB).',
    sourceIds: ['bwb', 'tsr'],
    hotspots: [
      { id: 'lattice', label: 'Standing Flow Lattice', position: [0, 0.3, 0], detail: 'Once powered civic transport; later mistaken for a mystical talisman.', classification: 'D' },
    ],
  },
]);

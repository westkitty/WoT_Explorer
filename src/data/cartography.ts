import { HistoricalEraId, KnowledgeClass } from '../types/domain';

/**
 * Project-local normalized cartographic coordinates:
 * X in [-1..1] (West = Aryth Ocean, East = Spine of the World / Aiel Waste / Shara)
 * Z in [-1..1] (North = Mountains of Dhoom / Great Blight, South = Sea of Storms)
 */

export interface MountainRangeDef {
  readonly id: string;
  readonly name: string;
  readonly points: readonly (readonly [number, number])[];
  readonly peakHeight: number;
  readonly ridgeWidth: number;
  readonly postBreakingOnly: boolean;
  readonly classification: KnowledgeClass;
  readonly sourceIds: readonly string[];
  readonly notes: string;
}

export interface RiverSystemDef {
  readonly id: string;
  readonly name: string;
  readonly historicalNames?: string;
  readonly points: readonly (readonly [number, number])[];
  readonly width: number;
  readonly postBreakingOnly: boolean;
  readonly classification: KnowledgeClass;
  readonly sourceIds: readonly string[];
  readonly notes: string;
}

export interface BiomeRegionDef {
  readonly id: string;
  readonly name: string;
  readonly center: readonly [number, number];
  readonly radius: number;
  readonly colorHex: string;
  readonly postBreakingOnly: boolean;
  readonly classification: KnowledgeClass;
}

export interface PoliticalTerritoryDef {
  readonly id: string;
  readonly name: string;
  readonly eraIds: readonly HistoricalEraId[];
  readonly center: readonly [number, number];
  readonly radiusX: number;
  readonly radiusZ: number;
  readonly colorHex: string;
  readonly classification: KnowledgeClass;
}

export interface CartographicRevelation {
  readonly id: string;
  readonly title: string;
  readonly presentStateLabel: string;
  readonly anomalyClue: string;
  readonly earlierTruth: string;
  readonly targetSiteId: string;
  readonly earlierEraId: HistoricalEraId;
  readonly laterEraId: HistoricalEraId;
  readonly classification: KnowledgeClass;
  readonly sourceIds: readonly string[];
}

export const MOUNTAIN_RANGES: readonly MountainRangeDef[] = Object.freeze([
  {
    id: 'spine-of-the-world',
    name: 'The Spine of the World',
    points: [
      [0.39, -0.75],
      [0.42, -0.45],
      [0.44, -0.15],
      [0.43, 0.15],
      [0.41, 0.48],
    ],
    peakHeight: 2.15,
    ridgeWidth: 0.11,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'tsr', 'bwb'],
    notes: 'Towering north-south barrier separating the Westlands from the Aiel Waste; raised during the Breaking.',
  },
  {
    id: 'mountains-of-mist',
    name: 'The Mountains of Mist',
    points: [
      [-0.56, -0.12],
      [-0.55, 0.08],
      [-0.54, 0.28],
      [-0.51, 0.46],
    ],
    peakHeight: 1.55,
    ridgeWidth: 0.1,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'tsr', 'bwb'],
    notes: 'Western range sheltering the Two Rivers (former Manetheren) from Tarabon and the Aryth coast.',
  },
  {
    id: 'mountains-of-dhoom',
    name: 'The Mountains of Dhoom',
    points: [
      [-0.45, -0.76],
      [-0.18, -0.78],
      [0.08, -0.75],
      [0.32, -0.77],
    ],
    peakHeight: 1.65,
    ridgeWidth: 0.1,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'ns', 'bwb'],
    notes: 'Northern border between the Borderlands (including fallen Malkier) and the Great Blight.',
  },
  {
    id: 'dragonmount-peak',
    name: 'Dragonmount',
    points: [[0.09, -0.21]],
    peakHeight: 2.55,
    ridgeWidth: 0.06,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'ns', 'tgs'],
    notes: 'Isolated volcanic peak west of Tar Valon, raised at Lews Therin Telamon’s death.',
  },
]);

export const RIVER_SYSTEMS: readonly RiverSystemDef[] = Object.freeze([
  {
    id: 'river-erinin-west',
    name: 'River Erinin (Alindrelle Branch)',
    points: [
      [0.19, -0.68],
      [0.17, -0.45],
      [0.145, -0.22], // West of Tar Valon island
      [0.17, 0.02],
      [0.21, 0.28],
      [0.24, 0.54], // Sea of Storms at Tear
    ],
    width: 0.06,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'tdr', 'bwb'],
    notes: 'The Mother of Rivers; splits around Tar Valon into Alindrelle (west) and Osendrelle (east), emptying at Tear.',
  },
  {
    id: 'river-erinin-east',
    name: 'River Erinin (Osendrelle Branch)',
    points: [
      [0.17, -0.45],
      [0.178, -0.22], // East of Tar Valon island
      [0.17, 0.02],
    ],
    width: 0.05,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['bwb', 'comp'],
    notes: 'Eastern channel encircling the island of Tar Valon.',
  },
  {
    id: 'river-arinelle',
    name: 'River Arinelle',
    points: [
      [-0.14, -0.58],
      [-0.19, -0.32],
      [-0.22, -0.05],
      [-0.21, 0.24],
      [-0.16, 0.54],
    ],
    width: 0.05,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'bwb'],
    notes: 'Major western river draining from the Borderlands past Whitebridge toward Illian.',
  },
  {
    id: 'taren-river',
    name: 'Taren (Tarendrelle) River',
    historicalNames: 'Tarendrelle',
    points: [
      [-0.53, 0.08],
      [-0.44, 0.11],
      [-0.36, 0.15],
    ],
    width: 0.04,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'tsr'],
    notes: 'Northern boundary of the Two Rivers; site of Manetheren’s final stand.',
  },
  {
    id: 'white-river',
    name: 'White River (Manetherendrelle)',
    historicalNames: 'Manetherendrelle',
    points: [
      [-0.52, 0.22],
      [-0.42, 0.2],
      [-0.33, 0.21],
    ],
    width: 0.04,
    postBreakingOnly: true,
    classification: 'A',
    sourceIds: ['eotw', 'tsr'],
    notes: 'Southern boundary of the Two Rivers, preserving Manetheren’s name in older records.',
  },
]);

export const BIOME_REGIONS: readonly BiomeRegionDef[] = Object.freeze([
  {
    id: 'great-blight',
    name: 'The Great Blight',
    center: [0.05, -0.82],
    radius: 0.45,
    colorHex: '#3f2735',
    postBreakingOnly: true,
    classification: 'A',
  },
  {
    id: 'aiel-waste',
    name: 'The Aiel Waste (Three-Fold Land)',
    center: [0.64, -0.02],
    radius: 0.34,
    colorHex: '#b38b59',
    postBreakingOnly: true,
    classification: 'A',
  },
  {
    id: 'two-rivers-basin',
    name: 'Two Rivers Fertile Basin',
    center: [-0.44, 0.14],
    radius: 0.14,
    colorHex: '#4f7a49',
    postBreakingOnly: true,
    classification: 'A',
  },
]);

export const POLITICAL_TERRITORIES: readonly PoliticalTerritoryDef[] = Object.freeze([
  {
    id: 'terr-aol-global',
    name: 'Global Hall of Servants',
    eraIds: ['age-of-legends', 'the-bore'],
    center: [0, 0],
    radiusX: 0.72,
    radiusZ: 0.65,
    colorHex: '#e6c15a',
    classification: 'A',
  },
  {
    id: 'terr-manetheren',
    name: 'Kingdom of Manetheren',
    eraIds: ['ten-nations'],
    center: [-0.44, 0.14],
    radiusX: 0.18,
    radiusZ: 0.16,
    colorHex: '#d9534f',
    classification: 'A',
  },
  {
    id: 'terr-hawkwing',
    name: 'Artur Hawkwing’s Empire',
    eraIds: ['hawkwing'],
    center: [-0.05, 0.05],
    radiusX: 0.56,
    radiusZ: 0.58,
    colorHex: '#d4af37',
    classification: 'A',
  },
  {
    id: 'terr-andor',
    name: 'Kingdom of Andor',
    eraIds: ['third-age-eve', 'novel-narrative', 'fourth-age'],
    center: [-0.14, 0.1],
    radiusX: 0.25,
    radiusZ: 0.16,
    colorHex: '#c94a4a',
    classification: 'A',
  },
  {
    id: 'terr-cairhien',
    name: 'Kingdom of Cairhien',
    eraIds: ['third-age-eve', 'novel-narrative'],
    center: [0.28, 0.03],
    radiusX: 0.13,
    radiusZ: 0.18,
    colorHex: '#4f86c6',
    classification: 'A',
  },
  {
    id: 'terr-tear',
    name: 'High Lords of Tear',
    eraIds: ['third-age-eve', 'novel-narrative'],
    center: [0.24, 0.45],
    radiusX: 0.16,
    radiusZ: 0.14,
    colorHex: '#c7a44a',
    classification: 'A',
  },
]);

export const CARTOGRAPHIC_REVELATIONS: readonly CartographicRevelation[] = Object.freeze([
  {
    id: 'rev-manetheren',
    title: 'The Kingdom Beneath the Two Rivers',
    presentStateLabel: 'Quiet pastoral basin between the Taren and White Rivers',
    anomalyClue: 'The southern river is still called "Manetherendrelle" in old texts, and marble slabs protrude beneath pastures.',
    earlierTruth: 'The Two Rivers occupies the heartland of fallen Manetheren, destroyed in the Trolloc Wars.',
    targetSiteId: 'manetheren',
    earlierEraId: 'ten-nations',
    laterEraId: 'third-age-eve',
    classification: 'A',
    sourceIds: ['eotw', 'tsr', 'bwb'],
  },
  {
    id: 'rev-tar-valon-dragonmount',
    title: 'The Mountain That Named the Island',
    presentStateLabel: 'White Tower gleaming on an Erinin island beneath Dragonmount’s shadow',
    anomalyClue: 'Dragonmount rises abruptly from a flat river basin with no tectonic range attached to it.',
    earlierTruth: 'Dragonmount did not exist in the Age of Legends—it erupted at Lews Therin’s death, reshaping the Erinin basin.',
    targetSiteId: 'dragonmount',
    earlierEraId: 'novel-narrative',
    laterEraId: 'fourth-age',
    classification: 'A',
    sourceIds: ['eotw', 'ns', 'tgs'],
  },
  {
    id: 'rev-malkier',
    title: 'The Lakes Beneath the Blight',
    presentStateLabel: 'Twisted Blight vegetation pressing against the Mountains of Dhoom',
    anomalyClue: 'Broken stone towers rise out of stagnant, poisoned marshland.',
    earlierTruth: 'Those marshes were the clear lakes of Malkier, guarded by the Seven Towers until 955 NE.',
    targetSiteId: 'malkier',
    earlierEraId: 'hawkwing',
    laterEraId: 'third-age-eve',
    classification: 'A',
    sourceIds: ['ns', 'eotw', 'kod'],
  },
  {
    id: 'rev-vsaine-sharom',
    title: 'The University City Lost to the Sea',
    presentStateLabel: 'Unmarked deep ocean and fractured Third Age coastlines',
    anomalyClue: 'Standing-flow conduits and cuendillar fragments wash up far from any known Third Age city.',
    earlierTruth: 'V’saine (Collam Daan & the floating Sharom) and Paaran Disen stood here before the Breaking erased them.',
    targetSiteId: 'paaran-disen',
    earlierEraId: 'age-of-legends',
    laterEraId: 'the-breaking',
    classification: 'B',
    sourceIds: ['tsr', 'bwb'],
  },
]);

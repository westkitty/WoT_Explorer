export type KnowledgeClass = 'A' | 'B' | 'C' | 'D' | 'E';

export const KNOWLEDGE_CLASS_LABELS: Record<KnowledgeClass, { name: string; summary: string; color: string }> = {
  A: {
    name: 'Established Canon',
    summary: 'Directly supported by authoritative published Wheel of Time novels and companion texts.',
    color: '#d4af37',
  },
  B: {
    name: 'Supported Interpretation',
    summary: 'Reasonable historical or structural interpretation grounded in published material.',
    color: '#6ec6ff',
  },
  C: {
    name: 'Uncertain or Disputed',
    summary: 'Information for which source records are incomplete, ambiguous, or contested.',
    color: '#f5b041',
  },
  D: {
    name: 'Speculative Reconstruction',
    summary: 'Original reconstruction filling historical or architectural gaps without contradicting canon.',
    color: '#b388ff',
  },
  E: {
    name: 'Alternate Pattern',
    summary: 'Explicitly hypothetical realities, counterfactuals, unwritten Ages, or original Turnings.',
    color: '#ff7b9c',
  },
};

export type ScaleLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const SCALE_LABELS: Record<ScaleLevel, string> = {
  1: 'The Pattern',
  2: 'The Wheel',
  3: 'The World',
  4: 'Civilization',
  5: 'Settlement',
  6: 'Personal',
  7: 'Artifact',
};

export type WorldContextMode = 'canonical' | 'speculative' | 'alternate';

export type ObservatoryViewMode =
  | 'cosmology'
  | 'atlas'
  | 'palimpsest'
  | 'one-power'
  | 'metaphysical'
  | 'artifact'
  | 'speculative'
  | 'turnings'
  | 'alternate'
  | 'chronology';

export type MetaphysicalRealm = 'tel-aran-rhiod' | 'the-ways' | 'portal-stones';

export type QualityPreset = 'low' | 'medium' | 'high';

export interface SourceEntry {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly year: number;
  readonly category: 'novel' | 'prequel' | 'companion' | 'author-statement' | 'continuity-note';
  readonly relevantScope: string;
  readonly notes: string;
}

export interface AgeDefinition {
  readonly index: number; // 1..7
  readonly canonicalLabel: string;
  readonly subtitle: string;
  readonly classification: KnowledgeClass;
  readonly summary: string;
  readonly knownMarkers: readonly string[];
  readonly uncertaintyNote: string;
  readonly sourceIds: readonly string[];
  readonly defaultEraId: string;
}

export type HistoricalEraId =
  | 'before-memory'
  | 'age-of-legends'
  | 'the-bore'
  | 'war-of-power'
  | 'the-breaking'
  | 'long-recovery'
  | 'ten-nations'
  | 'trolloc-wars'
  | 'hawkwing'
  | 'third-age-eve'
  | 'novel-narrative'
  | 'last-battle'
  | 'fourth-age';

export interface HistoricalEra {
  readonly id: HistoricalEraId;
  readonly ageIndex: number;
  readonly name: string;
  readonly chronologyLabel: string;
  readonly precision: 'mythic' | 'approximate' | 'documented-calendar';
  readonly classification: KnowledgeClass;
  readonly summary: string;
  readonly institutionalState: string;
  readonly breakingProgress: number; // 0 = pre-Breaking, 1 = post-Breaking
  readonly saidinTainted: boolean;
  readonly sourceIds: readonly string[];
}

export interface NovelBookEntry {
  readonly id: string;
  readonly order: number; // 0 for New Spring, 1..14 for main sequence
  readonly title: string;
  readonly historicalContext: string;
  readonly majorLocations: readonly string[];
  readonly keyCharacters: readonly string[];
  readonly significantEvents: readonly string[];
  readonly institutionalConsequences: string;
  readonly sourceId: string;
  readonly classification: KnowledgeClass;
}

export type LocationCondition =
  | 'prosperous'
  | 'strained'
  | 'besieged'
  | 'ruin'
  | 'buried-memory'
  | 'blight-consumed'
  | 'rebuilt'
  | 'uncertain';

export interface AtlasLocationState {
  readonly eraId: HistoricalEraId;
  readonly displayName: string;
  readonly condition: LocationCondition;
  readonly polity: string;
  readonly summary: string;
  readonly classification: KnowledgeClass;
}

export interface AtlasLocation {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly coords: readonly [number, number]; // Normalized [-1..1, -1..1] continental plane
  readonly elevation: number;
  readonly uncertaintyRadius: number;
  readonly palimpsestSiteId?: string;
  readonly associatedCultures: readonly string[];
  readonly states: readonly AtlasLocationState[];
  readonly sourceIds: readonly string[];
}

export interface CharacterPerspective {
  readonly periodLabel: string;
  readonly whatOccurred: string;
  readonly characterKnew: string;
  readonly characterBelieved: string;
  readonly revealedLater: string;
  readonly sourceIds: readonly string[];
}

export interface CharacterThread {
  readonly id: string;
  readonly name: string;
  readonly titles: readonly string[];
  readonly agePresence: readonly number[];
  readonly institutionalAffiliations: readonly string[];
  readonly associatedLocations: readonly string[];
  readonly relatedCharacterIds: readonly string[];
  readonly keyEventIds: readonly string[];
  readonly historicalConsequence: string;
  readonly rebirthNote?: string;
  readonly classification: KnowledgeClass;
  readonly uncertaintyNote: string;
  readonly sourceIds: readonly string[];
  readonly perspectives: readonly CharacterPerspective[];
}

export interface ForsakenEntry {
  readonly id: string;
  readonly chosenName: string;
  readonly originalName: string;
  readonly originalRole: string;
  readonly knownAllegiance: string;
  readonly historicalActions: readonly string[];
  readonly laterIdentity?: string;
  readonly relationships: readonly string[];
  readonly uncertainty: string;
  readonly classification: KnowledgeClass;
  readonly sourceIds: readonly string[];
}

export interface ArtifactHotspot {
  readonly id: string;
  readonly label: string;
  readonly position: readonly [number, number, number];
  readonly detail: string;
  readonly classification: KnowledgeClass;
}

export interface ArtifactRecord {
  readonly id: string;
  readonly name: string;
  readonly category: 'sa-angreal' | 'angreal' | 'ter-angreal' | 'relic' | 'seal';
  readonly modelType:
    | 'callandor'
    | 'choedan-kal'
    | 'horn-of-valere'
    | 'seal'
    | 'bowl-of-winds'
    | 'adam'
    | 'redstone-doorway'
    | 'dream-ring'
    | 'standing-flow';
  readonly age2Understanding: string;
  readonly age3Understanding: string;
  readonly materialNotes: string;
  readonly ownershipLineage: readonly string[];
  readonly associatedLocations: readonly string[];
  readonly functionalExplanation: string;
  readonly historicalConsequence: string;
  readonly classification: KnowledgeClass;
  readonly uncertaintyNote: string;
  readonly sourceIds: readonly string[];
  readonly hotspots: readonly ArtifactHotspot[];
}

export type ArchitecturalFamily =
  | 'age-of-legends'
  | 'the-bore'
  | 'war-of-power'
  | 'breaking-wasteland'
  | 'manetheren-citadel'
  | 'two-rivers-village'
  | 'malkier-towers'
  | 'blight-ruins'
  | 'tar-valon-tower'
  | 'rhuidean-plaza'
  | 'aiel-hold'
  | 'dragonmount-spire'
  | 'world-worth-saving'
  | 'shayol-ghul'
  | 'fourth-age-dawn'
  | 'speculative-forgotten'
  | 'speculative-rediscovery'
  | 'speculative-machines'
  | 'speculative-silence'
  | 'speculative-return';

export interface PalimpsestState {
  readonly eraId: HistoricalEraId;
  readonly label: string;
  readonly classification: KnowledgeClass;
  readonly architecturalFamily: ArchitecturalFamily;
  readonly inhabitantDensity: number; // 0..1
  readonly inhabitantMode: 'vibrant' | 'academic' | 'strained' | 'fleeing' | 'pastoral' | 'sparse' | 'none';
  readonly skyTop: string;
  readonly skyHorizon: string;
  readonly fogColor: string;
  readonly fogDensity: number;
  readonly ambientIntensity: number;
  readonly sunColor: string;
  readonly sunIntensity: number;
  readonly summary: string;
  readonly visibleChange: string;
  readonly sourceIds: readonly string[];
}

export interface PalimpsestSite {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly cameraAnchor: readonly [number, number, number];
  readonly cameraTarget: readonly [number, number, number];
  readonly states: readonly PalimpsestState[];
}

export interface WeaveExample {
  readonly id: string;
  readonly name: string;
  readonly powers: readonly ('Fire' | 'Earth' | 'Air' | 'Water' | 'Spirit')[];
  readonly tradition: 'Saidin' | 'Saidar' | 'Linked' | 'Age of Legends';
  readonly description: string;
  readonly historicalImpact: string;
  readonly classification: KnowledgeClass;
  readonly sourceIds: readonly string[];
}

export interface KnowledgeCollapseFactor {
  readonly id: string;
  readonly label: string;
  readonly defaultIntegrity: number; // 0..1
  readonly dependencyNote: string;
}

export interface SpeculativeScenario {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly classification: 'D' | 'E';
  readonly premise: string;
  readonly causalLogic: string;
  readonly architecturalFamily: ArchitecturalFamily;
  readonly institutionalStructure: string;
  readonly relationshipToChanneling: string;
  readonly motifTransformation: string;
  readonly discoveryPrompt: string;
  readonly skyTop: string;
  readonly skyHorizon: string;
  readonly accentColor: string;
}

export interface AlternateExperiment {
  readonly id: string;
  readonly title: string;
  readonly classification: 'E';
  readonly initialAssumptions: readonly string[];
  readonly changedCondition: string;
  readonly causalChain: readonly string[];
  readonly illustrativeOutcomes: readonly string[];
  readonly uncertaintyAndLimits: string;
}

export interface GeneratedAgeSummary {
  readonly ageIndex: number;
  readonly epithet: string;
  readonly dominantCivilization: string;
  readonly channelingState: string;
  readonly technologyState: string;
  readonly knowledgeRetention: number; // 0..1
  readonly structuralMotif: string;
  readonly crisisAndTransition: string;
}

export interface GeneratedTurning {
  readonly seed: string;
  readonly classification: 'E';
  readonly turningTitle: string;
  readonly recurringTheme: string;
  readonly ages: readonly GeneratedAgeSummary[];
}

export interface GuidedJourneyStep {
  readonly id: string;
  readonly title: string;
  readonly narration: string;
  readonly viewMode: ObservatoryViewMode;
  readonly scale: ScaleLevel;
  readonly eraId: HistoricalEraId;
  readonly palimpsestSiteId?: string;
  readonly artifactId?: string;
  readonly characterId?: string;
  readonly metaphysicalRealm?: MetaphysicalRealm;
  readonly speculativeScenarioId?: string;
  readonly evidenceNote: string;
  readonly sourceIds: readonly string[];
}

export interface GuidedJourney {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly classification: KnowledgeClass;
  readonly steps: readonly GuidedJourneyStep[];
}

export interface SignatureExperience {
  readonly number: string; // '01'..'20'
  readonly title: string;
  readonly summary: string;
  readonly targetViewMode: ObservatoryViewMode;
  readonly targetEraId: HistoricalEraId;
  readonly targetSiteId?: string;
  readonly targetArtifactId?: string;
  readonly targetRealm?: MetaphysicalRealm;
  readonly targetSpeculativeId?: string;
  readonly classification: KnowledgeClass;
}

export interface DiscoveryRecord {
  readonly id: string;
  readonly kind: 'location' | 'artifact' | 'character' | 'event' | 'comparison' | 'speculative' | 'turning' | 'experience';
  readonly title: string;
  readonly classification: KnowledgeClass;
  readonly timestamp: number;
  readonly summary: string;
  readonly sourceIds: readonly string[];
}

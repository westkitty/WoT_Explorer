import { HISTORICAL_ERAS, SEVEN_AGES } from '../data/ages';
import { PALIMPSEST_SITES } from '../data/palimpsests';
import {
  HistoricalEra,
  HistoricalEraId,
  KnowledgeClass,
  MetaphysicalRealm,
  ObservatoryViewMode,
  QualityPreset,
  ScaleLevel,
  WorldContextMode,
} from '../types/domain';

export interface ObservatoryState {
  readonly worldContext: WorldContextMode;
  readonly viewMode: ObservatoryViewMode;
  readonly scale: ScaleLevel;
  readonly ageIndex: number;
  readonly eraId: HistoricalEraId;
  readonly palimpsestSiteId: string;
  readonly palimpsestEraIndex: number;
  readonly breakingBlend: number;
  readonly saidinCleansed: boolean;
  readonly metaphysicalRealm: MetaphysicalRealm;
  readonly dreamPerceptionShift: number; // 0..1 in Tel'aran'rhiod
  readonly selectedArtifactId: string;
  readonly artifactContextAge: 2 | 3;
  readonly selectedCharacterId: string;
  readonly followThreadDepth: number; // 0..3
  readonly selectedBookId: string;
  readonly selectedSpeculativeId: string;
  readonly selectedAlternateId: string | null;
  readonly turningSeed: string;
  readonly compareTurningSeed: string;
  readonly activeJourneyId: string | null;
  readonly activeJourneyStep: number;
  readonly journeyPlaying: boolean;
  readonly evidenceLayerOpen: boolean;
  readonly inspectorOpen: boolean;
  readonly dockOpen: boolean;
  readonly menuOpen: boolean;
  readonly atlasLayers: {
    readonly rivers: boolean;
    readonly mountains: boolean;
    readonly territories: boolean;
    readonly routes: boolean;
    readonly uncertainty: boolean;
  };
  readonly activeRevelationId: string | null;
  readonly revelationStep: number; // 0: Present, 1: Anomaly, 2: Earlier Truth
  readonly quality: QualityPreset;
  readonly migraineMode: boolean;
  readonly reducedMotion: boolean;
  readonly audioEnabled: boolean;
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly ambienceVolume: number;
}

type StateListener = (state: Readonly<ObservatoryState>) => void;

export class WorldStateManager {
  private state: ObservatoryState;
  private listeners = new Set<StateListener>();
  private historyStack: Partial<ObservatoryState>[] = [];

  constructor(initialOverrides?: Partial<ObservatoryState>) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.state = {
      worldContext: 'canonical',
      viewMode: 'cosmology',
      scale: 2,
      ageIndex: 2,
      eraId: 'age-of-legends',
      palimpsestSiteId: 'paaran-disen',
      palimpsestEraIndex: 0,
      breakingBlend: 0,
      saidinCleansed: false,
      metaphysicalRealm: 'tel-aran-rhiod',
      dreamPerceptionShift: 0.2,
      selectedArtifactId: 'callandor',
      artifactContextAge: 3,
      selectedCharacterId: 'rand-althor',
      followThreadDepth: 0,
      selectedBookId: 'book-01',
      selectedSpeculativeId: 'age-forgotten-power',
      selectedAlternateId: null,
      turningSeed: 'turning-108',
      compareTurningSeed: 'turning-419',
      activeJourneyId: null,
      activeJourneyStep: 0,
      journeyPlaying: false,
      evidenceLayerOpen: false,
      inspectorOpen: false,
      dockOpen: false,
      menuOpen: false,
      atlasLayers: {
        rivers: true,
        mountains: true,
        territories: true,
        routes: true,
        uncertainty: true,
      },
      activeRevelationId: null,
      revelationStep: 0,
      quality: 'medium',
      migraineMode: prefersReduced,
      reducedMotion: prefersReduced,
      audioEnabled: false,
      masterVolume: 0.6,
      musicVolume: 0.55,
      ambienceVolume: 0.45,
      ...initialOverrides,
    };
  }

  public getState(): Readonly<ObservatoryState> {
    return this.state;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getListenerCount(): number {
    return this.listeners.size;
  }

  public getActiveEra(): HistoricalEra {
    return HISTORICAL_ERAS.find((e) => e.id === this.state.eraId) ?? HISTORICAL_ERAS[0];
  }

  public getActiveClassification(): KnowledgeClass {
    if (this.state.worldContext === 'alternate' || this.state.viewMode === 'alternate' || this.state.viewMode === 'turnings') {
      return 'E';
    }
    if (this.state.worldContext === 'speculative' || this.state.viewMode === 'speculative') {
      return 'E';
    }
    if (this.state.viewMode === 'palimpsest') {
      const site = PALIMPSEST_SITES.find((s) => s.id === this.state.palimpsestSiteId);
      const st = site?.states[this.state.palimpsestEraIndex];
      if (st) return st.classification;
    }
    if (this.state.viewMode === 'cosmology') {
      const age = SEVEN_AGES.find((a) => a.index === this.state.ageIndex);
      if (age) return age.classification;
    }
    return this.getActiveEra().classification;
  }

  public update(patch: Partial<ObservatoryState>, pushHistory = false): void {
    if (pushHistory) {
      this.historyStack.push({
        worldContext: this.state.worldContext,
        viewMode: this.state.viewMode,
        scale: this.state.scale,
        ageIndex: this.state.ageIndex,
        eraId: this.state.eraId,
        palimpsestSiteId: this.state.palimpsestSiteId,
        palimpsestEraIndex: this.state.palimpsestEraIndex,
        metaphysicalRealm: this.state.metaphysicalRealm,
        selectedArtifactId: this.state.selectedArtifactId,
      });
      if (this.historyStack.length > 24) {
        this.historyStack.shift();
      }
    }

    const next: ObservatoryState = { ...this.state, ...patch };

    // Sync worldContext automatically based on viewMode while keeping canonical data immutable
    if (patch.viewMode) {
      if (patch.viewMode === 'speculative' || patch.viewMode === 'turnings') {
        (next as { worldContext: WorldContextMode }).worldContext = 'speculative';
      } else if (patch.viewMode === 'alternate') {
        (next as { worldContext: WorldContextMode }).worldContext = 'alternate';
      } else if (!patch.worldContext) {
        (next as { worldContext: WorldContextMode }).worldContext = 'canonical';
      }
    }

    // Sync breakingBlend and saidinCleansed when eraId changes explicitly without overriding manual sliders
    if (patch.eraId && patch.breakingBlend === undefined) {
      const era = HISTORICAL_ERAS.find((e) => e.id === patch.eraId);
      if (era) {
        (next as { breakingBlend: number }).breakingBlend = era.breakingProgress;
        (next as { ageIndex: number }).ageIndex = era.ageIndex;
        if (patch.saidinCleansed === undefined) {
          (next as { saidinCleansed: boolean }).saidinCleansed =
            era.id === 'last-battle' || era.id === 'fourth-age' || !era.saidinTainted;
        }
      }
    }

    this.state = next;
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  public canGoBack(): boolean {
    return this.historyStack.length > 0;
  }

  public goBack(): boolean {
    const prev = this.historyStack.pop();
    if (!prev) return false;
    this.update(prev, false);
    return true;
  }

  public returnToProtectedCanon(): void {
    this.update(
      {
        worldContext: 'canonical',
        selectedAlternateId: null,
        viewMode: 'cosmology',
        scale: 2,
        ageIndex: 2,
        eraId: 'age-of-legends',
      },
      true
    );
  }
}

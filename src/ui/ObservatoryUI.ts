import { HISTORICAL_ERAS, NOVEL_BOOKS, SEVEN_AGES } from '../data/ages';
import { ARTIFACTS } from '../data/artifacts';
import { ATLAS_LOCATIONS } from '../data/atlas';
import { CARTOGRAPHIC_REVELATIONS } from '../data/cartography';
import { CHARACTER_THREADS, THIRTEEN_FORSAKEN } from '../data/characters';
import { GUIDED_JOURNEYS, SIGNATURE_EXPERIENCES } from '../data/journeys';
import { DOCUMENTED_WEAVES, KNOWLEDGE_COLLAPSE_FACTORS } from '../data/onePower';
import { PALIMPSEST_SITES } from '../data/palimpsests';
import { getSourcesByIds } from '../data/sources';
import {
  ALTERNATE_EXPERIMENTS,
  compareTurnings,
  generateTurning,
  SPECULATIVE_SCENARIOS,
} from '../data/speculative';
import { SceneDirector } from '../engine/SceneDirector';
import { DiscoveryJournal } from '../state/DiscoveryJournal';
import { PatternEngine } from '../state/PatternEngine';
import { ObservatoryState, WorldStateManager } from '../state/WorldStateManager';
import {
  KNOWLEDGE_CLASS_LABELS,
  KnowledgeClass,
  ObservatoryViewMode,
  QualityPreset,
} from '../types/domain';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function badgeHtml(cls: KnowledgeClass): string {
  const info = KNOWLEDGE_CLASS_LABELS[cls];
  return `<span class="obs-pill obs-class-badge" style="color:${info.color}" title="${esc(info.summary)}">Class ${cls}: ${esc(info.name)}</span>`;
}

export class ObservatoryUI {
  private root: HTMLElement;
  private viewportEl: HTMLElement;
  private topbarEl: HTMLElement;
  private inspectorTabEl: HTMLButtonElement;
  private drawerEl: HTMLElement;
  private dockTabEl: HTMLButtonElement;
  private dockEl: HTMLElement;
  private journeyEl: HTMLElement;
  private modalBackdropEl: HTMLElement;
  private liveAnnouncerEl: HTMLElement;

  private stateManager: WorldStateManager;
  private journal: DiscoveryJournal;
  private patternEngine = new PatternEngine();
  private director: SceneDirector;

  private modalKind: 'none' | 'journal' | 'settings' | 'experiences' = 'none';
  private collapseValues: Record<string, number> = {};
  private selectedPowers = new Set<string>(['Fire', 'Spirit']);
  private weaveLabMode: 'canonical' | 'educational' | 'experimental' = 'canonical';
  private unsubscribeState: () => void;
  private unsubscribeJournal: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onCanvasClickBound: (e: MouseEvent) => void;

  constructor(
    container: HTMLElement,
    stateManager: WorldStateManager,
    journal: DiscoveryJournal,
    director: SceneDirector,
    viewportEl: HTMLElement
  ) {
    this.root = container;
    this.stateManager = stateManager;
    this.journal = journal;
    this.director = director;
    this.viewportEl = viewportEl;

    for (const f of KNOWLEDGE_COLLAPSE_FACTORS) {
      this.collapseValues[f.id] = f.defaultIntegrity;
    }

    this.topbarEl = document.createElement('header');
    this.topbarEl.className = 'obs-topbar';
    this.topbarEl.setAttribute('aria-label', 'Observatory Status and Controls');

    this.inspectorTabEl = document.createElement('button');
    this.inspectorTabEl.className = 'obs-inspector-tab';
    this.inspectorTabEl.type = 'button';
    this.inspectorTabEl.dataset.action = 'toggle-inspector';
    this.inspectorTabEl.setAttribute('aria-label', 'Open Inspector Panel');
    this.inspectorTabEl.textContent = 'Inspect ◂';

    this.drawerEl = document.createElement('aside');
    this.drawerEl.className = 'obs-drawer';
    this.drawerEl.setAttribute('aria-label', 'Contextual Inspector');

    this.dockTabEl = document.createElement('button');
    this.dockTabEl.className = 'obs-dock-tab';
    this.dockTabEl.type = 'button';
    this.dockTabEl.dataset.action = 'toggle-dock';
    this.dockTabEl.setAttribute('aria-label', 'Open Worlds and Timeline');

    this.journeyEl = document.createElement('section');
    this.journeyEl.className = 'obs-journey-banner';
    this.journeyEl.style.display = 'none';
    this.journeyEl.setAttribute('aria-label', 'Guided Journey');

    this.dockEl = document.createElement('nav');
    this.dockEl.className = 'obs-dock';
    this.dockEl.setAttribute('aria-label', 'Temporal and Mode Navigation');

    this.modalBackdropEl = document.createElement('div');
    this.modalBackdropEl.className = 'obs-modal-backdrop hidden';
    this.modalBackdropEl.setAttribute('role', 'dialog');
    this.modalBackdropEl.setAttribute('aria-modal', 'true');

    this.liveAnnouncerEl = document.createElement('div');
    this.liveAnnouncerEl.className = 'sr-only';
    this.liveAnnouncerEl.setAttribute('aria-live', 'polite');

    this.root.append(
      this.topbarEl,
      this.inspectorTabEl,
      this.drawerEl,
      this.journeyEl,
      this.dockTabEl,
      this.dockEl,
      this.modalBackdropEl,
      this.liveAnnouncerEl
    );

    this.unsubscribeState = this.stateManager.subscribe((s) => this.render(s));
    this.unsubscribeJournal = this.journal.subscribe(() => {
      if (this.modalKind !== 'none') this.renderModal();
    });

    this.onCanvasClickBound = (e) => {
      const hit = this.director.raycastAt(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.kind === 'age') {
        const ageIdx = Number(hit.id);
        const age = SEVEN_AGES.find((a) => a.index === ageIdx);
        if (age) {
          this.stateManager.update({ ageIndex: ageIdx, eraId: age.defaultEraId as ObservatoryState['eraId'] }, true);
          this.journal.markExperience('01', 'A Wheel Without a Beginning', age.classification);
        }
      } else if (hit.kind === 'location') {
        const loc = ATLAS_LOCATIONS.find((l) => l.id === hit.id);
        if (loc) {
          this.journal.record({
            id: `loc-${loc.id}`,
            kind: 'location',
            title: loc.name,
            classification: 'A',
            summary: loc.region,
            sourceIds: loc.sourceIds,
          });
          if (loc.palimpsestSiteId) {
            this.stateManager.update(
              {
                viewMode: 'palimpsest',
                scale: 5,
                palimpsestSiteId: loc.palimpsestSiteId,
                palimpsestEraIndex: 0,
              },
              true
            );
          }
        }
      } else if (hit.kind === 'weave-node') {
        if (this.selectedPowers.has(hit.id)) this.selectedPowers.delete(hit.id);
        else this.selectedPowers.add(hit.id);
        this.render(this.stateManager.getState());
      }
    };
    this.viewportEl.addEventListener('click', this.onCanvasClickBound);

    this.onKeyDownBound = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowLeft') this.director.orbitCamera(-0.18, 0);
      else if (e.key === 'ArrowRight') this.director.orbitCamera(0.18, 0);
      else if (e.key === 'ArrowUp') this.director.orbitCamera(0, -0.1);
      else if (e.key === 'ArrowDown') this.director.orbitCamera(0, 0.1);
      else if (e.key === 'Escape') {
        if (this.modalKind !== 'none') {
          this.modalKind = 'none';
          this.renderModal();
        } else {
          const st = this.stateManager.getState();
          if (st.menuOpen || st.inspectorOpen || st.dockOpen) {
            this.stateManager.update({ menuOpen: false, inspectorOpen: false, dockOpen: false });
          }
        }
      }
    };
    window.addEventListener('keydown', this.onKeyDownBound);

    this.render(this.stateManager.getState());
  }

  private render(state: Readonly<ObservatoryState>): void {
    document.body.classList.toggle('migraine-mode', state.migraineMode);

    const era = this.stateManager.getActiveEra();
    const age = SEVEN_AGES.find((a) => a.index === state.ageIndex) ?? SEVEN_AGES[1];
    const cls = this.stateManager.getActiveClassification();
    const contextLabel =
      state.worldContext === 'canonical'
        ? 'Protected Canon'
        : state.worldContext === 'speculative'
          ? 'Speculative Noncanonical'
          : 'Alternate Pattern';

    this.topbarEl.innerHTML = `
      <div class="obs-corner-pill">
        <h1 class="obs-title">ECHOES OF THE PATTERN</h1>
        <span class="obs-meta-inline">${esc(age.canonicalLabel)} • ${esc(era.name)}</span>
        <span class="obs-pill" data-testid="context-pill">${esc(contextLabel)}</span>
        ${badgeHtml(cls)}
      </div>
      <div class="obs-menu-wrap">
        <div class="obs-corner-pill">
          ${this.stateManager.canGoBack() ? '<button class="obs-btn" data-action="back" title="Return to previous viewpoint" aria-label="Go Back">←</button>' : ''}
          <button class="obs-btn ${state.menuOpen ? 'active' : ''}" data-action="toggle-menu" aria-expanded="${state.menuOpen}">Menu ▾</button>
        </div>
        <div class="obs-menu-popover ${state.menuOpen ? '' : 'hidden'}">
          <button class="obs-btn ${state.evidenceLayerOpen ? 'active' : ''}" data-action="toggle-evidence">Source Evidence</button>
          <button class="obs-btn" data-action="open-experiences">20 Discoveries</button>
          <button class="obs-btn" data-action="open-journal">Discovery Journal (${this.journal.getAll().length})</button>
          <button class="obs-btn ${state.migraineMode ? 'active' : ''}" data-action="toggle-migraine">Migraine Mode: ${state.migraineMode ? 'On' : 'Off'}</button>
          <button class="obs-btn ${state.audioEnabled ? 'active' : ''}" data-action="toggle-audio">Audio: ${state.audioEnabled ? 'On' : 'Off'}</button>
          <button class="obs-btn" data-action="open-settings">Settings &amp; Diagnostics</button>
        </div>
      </div>
    `;

    this.liveAnnouncerEl.textContent = `${this.getDrawerTitle(state)} — ${age.canonicalLabel}, ${era.name}`;

    this.inspectorTabEl.classList.toggle('hidden', state.inspectorOpen);
    this.drawerEl.classList.toggle('collapsed', !state.inspectorOpen);
    this.drawerEl.innerHTML = `
      <div class="obs-drawer-header">
        <h2 class="obs-drawer-title">${esc(this.getDrawerTitle(state))}</h2>
        <div class="obs-row">
          <span class="obs-muted">Scale ${state.scale}</span>
          <button class="obs-btn" data-action="toggle-inspector" aria-label="Close Inspector Panel">✕</button>
        </div>
      </div>
      <div class="obs-drawer-body">
        ${this.renderDrawerBody(state)}
        ${state.evidenceLayerOpen ? this.renderEvidenceSection(state) : ''}
      </div>
    `;

    this.renderJourneyBanner(state);
    this.renderDock(state);
    this.bindEvents();
  }

  private getDrawerTitle(state: Readonly<ObservatoryState>): string {
    switch (state.viewMode) {
      case 'cosmology':
        return 'Cosmological Observatory';
      case 'atlas':
        return 'Historical Atlas & Breaking Morph';
      case 'palimpsest':
        return 'Historical Palimpsest';
      case 'one-power':
        return 'One Power Observatory';
      case 'metaphysical':
        return 'Metaphysical Realms';
      case 'artifact':
        return 'Artifact Lineage Engine';
      case 'speculative':
        return 'Unwritten Ages (Speculative)';
      case 'turnings':
        return 'Infinite Turnings Engine';
      case 'alternate':
        return 'Alternate Pattern Laboratory';
      case 'chronology':
        return 'Character Threads & 15 Novels';
    }
  }

  private renderDrawerBody(state: Readonly<ObservatoryState>): string {
    switch (state.viewMode) {
      case 'cosmology':
        return this.renderCosmologyPanel(state);
      case 'atlas':
        return this.renderAtlasPanel(state);
      case 'palimpsest':
        return this.renderPalimpsestPanel(state);
      case 'one-power':
        return this.renderOnePowerPanel(state);
      case 'metaphysical':
        return this.renderMetaphysicalPanel(state);
      case 'artifact':
        return this.renderArtifactPanel(state);
      case 'speculative':
        return this.renderSpeculativePanel(state);
      case 'turnings':
        return this.renderTurningsPanel(state);
      case 'alternate':
        return this.renderAlternatePanel(state);
      case 'chronology':
        return this.renderChronologyPanel(state);
    }
  }

  private renderCosmologyPanel(state: Readonly<ObservatoryState>): string {
    const age = SEVEN_AGES.find((a) => a.index === state.ageIndex) ?? SEVEN_AGES[1];
    const ch = this.patternEngine.getCharacter(state.selectedCharacterId);
    const stages = this.patternEngine.getThreadStages(ch.id);

    return `
      <div class="obs-section">
        <h3>${esc(age.canonicalLabel)}</h3>
        <p class="obs-muted">${esc(age.subtitle)}</p>
        <p>${esc(age.summary)}</p>
        <p class="obs-muted"><strong>Uncertainty:</strong> ${esc(age.uncertaintyNote)}</p>
        <div class="obs-row" style="margin-top:8px">
          ${SEVEN_AGES.map(
            (a) =>
              `<button class="obs-btn ${a.index === state.ageIndex ? 'active' : ''}" data-select-age="${a.index}">Age ${a.index}</button>`
          ).join('')}
        </div>
      </div>
      <div class="obs-section">
        <h3>Follow a Thread in the Pattern</h3>
        <div class="obs-field">
          <label for="cosmo-char">Character Thread</label>
          <select id="cosmo-char" class="obs-select" data-change="character">
            ${CHARACTER_THREADS.map(
              (c) => `<option value="${c.id}" ${c.id === state.selectedCharacterId ? 'selected' : ''}>${esc(c.name)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="obs-row">
          ${stages
            .map(
              (st) =>
                `<button class="obs-btn ${state.followThreadDepth === st.depth ? 'active' : ''}" data-thread-depth="${st.depth}">${st.depth + 1}. ${esc(st.label)}</button>`
            )
            .join('')}
        </div>
        <p style="margin-top:8px"><strong>${esc(stages[state.followThreadDepth].label)}:</strong> ${esc(stages[state.followThreadDepth].summary)}</p>
        <ul style="margin:6px 0;padding-left:18px;font-size:12px">
          ${stages[state.followThreadDepth].items
            .map((it) => `<li><strong>${esc(it.title)}</strong>: ${esc(it.detail)}</li>`)
            .join('')}
        </ul>
      </div>
      <div class="obs-section">
        <h3>Guided Journeys</h3>
        <div class="obs-row">
          ${GUIDED_JOURNEYS.map(
            (j) => `<button class="obs-btn" data-start-journey="${j.id}">${esc(j.title)}</button>`
          ).join('')}
        </div>
      </div>
    `;
  }

  private renderAtlasPanel(state: Readonly<ObservatoryState>): string {
    const rev =
      CARTOGRAPHIC_REVELATIONS.find((r) => r.id === state.activeRevelationId) ??
      CARTOGRAPHIC_REVELATIONS[0];
    const layerLabels: { key: keyof ObservatoryState['atlasLayers']; label: string }[] = [
      { key: 'rivers', label: 'Rivers' },
      { key: 'mountains', label: 'Mountains' },
      { key: 'territories', label: 'Territories' },
      { key: 'routes', label: 'Routes' },
      { key: 'uncertainty', label: 'Uncertainty' },
    ];

    return `
      <div class="obs-section">
        <h3>Breaking Geography Morph</h3>
        <p class="obs-muted">Scrub between reconstructed Age-2 continental continuity and post-Breaking Third Age geography.</p>
        <div class="obs-field">
          <label for="breaking-slider">Breaking Transformation: ${Math.round(state.breakingBlend * 100)}%</label>
          <input id="breaking-slider" type="range" min="0" max="1" step="0.02" value="${state.breakingBlend}" data-input="breaking-blend" />
        </div>
        <div class="obs-row" style="margin-top:6px">
          ${layerLabels
            .map(
              (l) =>
                `<button class="obs-btn ${state.atlasLayers[l.key] ? 'active' : ''}" data-atlas-layer="${l.key}">${l.label}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="obs-section" data-testid="cartographic-revelation">
        <h3>Cartographic Revelation</h3>
        <div class="obs-field">
          <label for="rev-select">Select Landscape Mystery</label>
          <select id="rev-select" class="obs-select" data-change="revelation">
            ${CARTOGRAPHIC_REVELATIONS.map(
              (r) => `<option value="${r.id}" ${r.id === rev.id ? 'selected' : ''}>${esc(r.title)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="obs-row" style="margin:6px 0">
          <button class="obs-btn ${state.revelationStep === 0 ? 'active' : ''}" data-rev-step="0">1. Present</button>
          <button class="obs-btn ${state.revelationStep === 1 ? 'active' : ''}" data-rev-step="1">2. Anomaly</button>
          <button class="obs-btn ${state.revelationStep === 2 ? 'active' : ''}" data-rev-step="2">3. Earlier Truth</button>
        </div>
        <p>${esc(
          state.revelationStep === 0
            ? rev.presentStateLabel
            : state.revelationStep === 1
              ? rev.anomalyClue
              : rev.earlierTruth
        )}</p>
        <div class="obs-row" style="margin-top:6px">
          <button class="obs-btn" data-rev-enter="${rev.targetSiteId}" data-rev-era="${rev.earlierEraId}">Enter Earlier State</button>
          <button class="obs-btn" data-rev-enter="${rev.targetSiteId}" data-rev-era="${rev.laterEraId}">Return to Later State</button>
        </div>
      </div>
      <div class="obs-section">
        <h3>Locations in Active Era (${esc(this.stateManager.getActiveEra().name)})</h3>
        ${ATLAS_LOCATIONS.map((loc) => {
          const st = loc.states.find((s) => s.eraId === state.eraId) ?? loc.states[loc.states.length - 1];
          return `
            <div style="border-top:1px solid var(--border-subtle);padding:6px 0">
              <div class="obs-row" style="justify-content:space-between">
                <strong>${esc(st.displayName)}</strong>
                <span class="obs-pill">${esc(st.condition)}</span>
              </div>
              <p class="obs-muted">${esc(st.polity)} — ${esc(st.summary)}</p>
              ${
                loc.palimpsestSiteId
                  ? `<button class="obs-btn" data-open-palimpsest="${loc.palimpsestSiteId}">Enter Environment</button>`
                  : ''
              }
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderPalimpsestPanel(state: Readonly<ObservatoryState>): string {
    const site = PALIMPSEST_SITES.find((s) => s.id === state.palimpsestSiteId) ?? PALIMPSEST_SITES[0];
    const eraState = site.states[state.palimpsestEraIndex] ?? site.states[0];
    const collapseScore =
      Object.values(this.collapseValues).reduce((a, b) => a + b, 0) / KNOWLEDGE_COLLAPSE_FACTORS.length;

    return `
      <div class="obs-section">
        <div class="obs-field">
          <label for="pal-site">Palimpsest Location</label>
          <select id="pal-site" class="obs-select" data-change="palimpsest-site">
            ${PALIMPSEST_SITES.map(
              (s) => `<option value="${s.id}" ${s.id === site.id ? 'selected' : ''}>${esc(s.name)}</option>`
            ).join('')}
          </select>
        </div>
        <p class="obs-muted">${esc(site.subtitle)}</p>
        <div class="obs-row" style="margin-top:6px">
          ${site.states
            .map(
              (st, idx) =>
                `<button class="obs-btn ${idx === state.palimpsestEraIndex ? 'active' : ''}" data-pal-era="${idx}">${esc(st.label.split('—')[0].trim())}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="obs-section">
        <h3>${esc(eraState.label)}</h3>
        ${badgeHtml(eraState.classification)}
        <p style="margin-top:6px">${esc(eraState.summary)}</p>
        <p class="obs-muted"><strong>World-State Delta:</strong> ${esc(eraState.visibleChange)}</p>
      </div>
      <div class="obs-section">
        <h3>Knowledge-Collapse Systems Model (Illustrative)</h3>
        <p class="obs-muted">Preserved Civilizational Capability: <strong>${Math.round(collapseScore * 100)}%</strong></p>
        ${KNOWLEDGE_COLLAPSE_FACTORS.map(
          (f) => `
          <div class="obs-field">
            <label for="collapse-${f.id}">${esc(f.label)}: ${Math.round((this.collapseValues[f.id] ?? f.defaultIntegrity) * 100)}%</label>
            <input id="collapse-${f.id}" type="range" min="0" max="1" step="0.05" value="${this.collapseValues[f.id] ?? f.defaultIntegrity}" data-collapse-id="${f.id}" />
          </div>`
        ).join('')}
      </div>
    `;
  }

  private renderOnePowerPanel(state: Readonly<ObservatoryState>): string {
    return `
      <div class="obs-section">
        <h3>The Cleansing of Saidin</h3>
        <p>${
          state.saidinCleansed
            ? 'Saidin flows pure amber-gold after the Cleansing at Shadar Logoth (Winter’s Heart).'
            : 'The Dark One’s oily taint coats saidin, driving male channelers to madness and rot.'
        }</p>
        <button class="obs-btn ${state.saidinCleansed ? 'active' : ''}" data-action="toggle-cleansing">
          ${state.saidinCleansed ? 'Compare Pre-Cleansing (Tainted)' : 'Execute Cleansing Comparison'}
        </button>
      </div>
      <div class="obs-section">
        <h3>Weave Laboratory</h3>
        <div class="obs-row" style="margin-bottom:8px">
          <button class="obs-btn ${this.weaveLabMode === 'canonical' ? 'active' : ''}" data-weave-mode="canonical">Canonical</button>
          <button class="obs-btn ${this.weaveLabMode === 'educational' ? 'active' : ''}" data-weave-mode="educational">Educational</button>
          <button class="obs-btn ${this.weaveLabMode === 'experimental' ? 'active' : ''}" data-weave-mode="experimental">Experimental</button>
        </div>
        <div class="obs-row">
          ${(['Fire', 'Earth', 'Air', 'Water', 'Spirit'] as const)
            .map(
              (p) =>
                `<button class="obs-btn ${this.selectedPowers.has(p) ? 'active' : ''}" data-toggle-power="${p}">${p}</button>`
            )
            .join('')}
        </div>
        <p class="obs-muted" style="margin-top:8px">
          ${
            this.weaveLabMode === 'experimental'
              ? `Noncanonical Sandbox: [${Array.from(this.selectedPowers).join(' + ')}] — arbitrary combinations do not constitute canonical weaves.`
              : 'Select documented weaves below to inspect canonically attested Five-Power combinations:'
          }
        </p>
        ${DOCUMENTED_WEAVES.map(
          (w) => `
          <div style="border-top:1px solid var(--border-subtle);padding:6px 0">
            <strong>${esc(w.name)}</strong> <span class="obs-muted">(${esc(w.tradition)} • ${w.powers.join(', ')})</span>
            <p>${esc(w.description)}</p>
          </div>`
        ).join('')}
      </div>
    `;
  }

  private renderMetaphysicalPanel(state: Readonly<ObservatoryState>): string {
    return `
      <div class="obs-section">
        <h3>Select Spatial System</h3>
        <div class="obs-row">
          <button class="obs-btn ${state.metaphysicalRealm === 'tel-aran-rhiod' ? 'active' : ''}" data-realm="tel-aran-rhiod">Tel’aran’rhiod</button>
          <button class="obs-btn ${state.metaphysicalRealm === 'the-ways' ? 'active' : ''}" data-realm="the-ways">The Ways (Ogier)</button>
          <button class="obs-btn ${state.metaphysicalRealm === 'portal-stones' ? 'active' : ''}" data-realm="portal-stones">Portal Stones</button>
        </div>
      </div>
      ${
        state.metaphysicalRealm === 'tel-aran-rhiod'
          ? `<div class="obs-section">
              <h3>Tel’aran’rhiod — World of Dreams</h3>
              <p>Maintains separate state from waking geography. Permanent structures persist; unguarded details shift with thought.</p>
              <div class="obs-field">
                <label for="dream-shift-slider">Thought / Perception Shift: ${Math.round(state.dreamPerceptionShift * 100)}%</label>
                <input id="dream-shift-slider" type="range" min="0" max="1" step="0.05" value="${state.dreamPerceptionShift}" data-input="dream-shift" />
              </div>
            </div>`
          : state.metaphysicalRealm === 'the-ways'
            ? `<div class="obs-section">
                <h3>The Ways & Ogier History</h3>
                <p>Grown via the Talisman of Growing during the Breaking for Ogier who missed the stedding; later tainted by Machin Shin during the War of Power/Breaking aftermath.</p>
              </div>`
            : `<div class="obs-section">
                <h3>Portal Stones — Alternate Worlds</h3>
                <p>Pre-Breaking monoliths inscribed with symbols linking parallel worlds ("Flicker" in The Great Hunt).</p>
              </div>`
      }
    `;
  }

  private renderArtifactPanel(state: Readonly<ObservatoryState>): string {
    const art = ARTIFACTS.find((a) => a.id === state.selectedArtifactId) ?? ARTIFACTS[0];
    return `
      <div class="obs-section">
        <div class="obs-field">
          <label for="art-select">Select Artifact</label>
          <select id="art-select" class="obs-select" data-change="artifact">
            ${ARTIFACTS.map(
              (a) => `<option value="${a.id}" ${a.id === art.id ? 'selected' : ''}>${esc(a.name)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="obs-row" style="margin-top:6px">
          <button class="obs-btn ${state.artifactContextAge === 2 ? 'active' : ''}" data-art-age="2">Age 2 Origin</button>
          <button class="obs-btn ${state.artifactContextAge === 3 ? 'active' : ''}" data-art-age="3">Age 3 Interpretation</button>
        </div>
        <p style="margin-top:8px"><strong>${state.artifactContextAge === 2 ? 'Second Age Understanding:' : 'Third Age Understanding:'}</strong> ${esc(
          state.artifactContextAge === 2 ? art.age2Understanding : art.age3Understanding
        )}</p>
        <p class="obs-muted"><strong>Material:</strong> ${esc(art.materialNotes)}</p>
        <p class="obs-muted"><strong>Lineage:</strong> ${esc(art.ownershipLineage.join(' → '))}</p>
      </div>
      <div class="obs-section">
        <h4>3D Hotspots</h4>
        ${art.hotspots.map((h) => `<p><strong>${esc(h.label)}:</strong> ${esc(h.detail)}</p>`).join('')}
      </div>
    `;
  }

  private renderSpeculativePanel(state: Readonly<ObservatoryState>): string {
    const spec = SPECULATIVE_SCENARIOS.find((s) => s.id === state.selectedSpeculativeId) ?? SPECULATIVE_SCENARIOS[0];
    return `
      <div class="obs-section">
        ${badgeHtml(spec.classification)}
        <h3 style="margin-top:6px">${esc(spec.title)}</h3>
        <div class="obs-field">
          <label for="spec-select">Unwritten Age Scenario</label>
          <select id="spec-select" class="obs-select" data-change="speculative">
            ${SPECULATIVE_SCENARIOS.map(
              (s) => `<option value="${s.id}" ${s.id === spec.id ? 'selected' : ''}>${esc(s.title)}</option>`
            ).join('')}
          </select>
        </div>
        <p>${esc(spec.premise)}</p>
        <p class="obs-muted"><strong>Causal Logic:</strong> ${esc(spec.causalLogic)}</p>
        <p class="obs-muted"><strong>Motif Transformation:</strong> ${esc(spec.motifTransformation)}</p>
        <p><strong>Discovery:</strong> ${esc(spec.discoveryPrompt)}</p>
        <button class="obs-btn" data-action="return-canon">Return to Protected Canon</button>
      </div>
    `;
  }

  private renderTurningsPanel(state: Readonly<ObservatoryState>): string {
    const tA = generateTurning(state.turningSeed);
    const tB = generateTurning(state.compareTurningSeed);
    const diff = compareTurnings(tA, tB);

    return `
      <div class="obs-section">
        ${badgeHtml('E')}
        <h3 style="margin-top:6px">Infinite Turnings Engine</h3>
        <div class="obs-field">
          <label for="turning-seed">Primary Turning Seed</label>
          <div class="obs-row">
            <input id="turning-seed" class="obs-input" value="${esc(state.turningSeed)}" data-input="turning-seed" />
            <button class="obs-btn" data-action="random-turning">New Seed</button>
          </div>
        </div>
        <p class="obs-muted"><strong>Theme:</strong> ${esc(tA.recurringTheme)}</p>
        ${tA.ages
          .map(
            (a) => `
          <div style="border-top:1px solid var(--border-subtle);padding:5px 0">
            <strong>Age ${a.ageIndex}: ${esc(a.epithet)}</strong>
            <p class="obs-muted">${esc(a.dominantCivilization)} • Retention: ${Math.round(a.knowledgeRetention * 100)}%</p>
            <p class="obs-muted">Motif: ${esc(a.structuralMotif)}</p>
          </div>`
          )
          .join('')}
      </div>
      <div class="obs-section">
        <h3>Compare Turnings</h3>
        <div class="obs-field">
          <label for="compare-seed">Comparison Turning Seed</label>
          <input id="compare-seed" class="obs-input" value="${esc(state.compareTurningSeed)}" data-input="compare-seed" />
        </div>
        ${diff.structuralNotes.map((n) => `<p class="obs-muted">• ${esc(n)}</p>`).join('')}
        <button class="obs-btn" data-action="return-canon">Return to Protected Canon</button>
      </div>
    `;
  }

  private renderAlternatePanel(state: Readonly<ObservatoryState>): string {
    const exp =
      ALTERNATE_EXPERIMENTS.find((e) => e.id === state.selectedAlternateId) ?? ALTERNATE_EXPERIMENTS[0];
    return `
      <div class="obs-section">
        ${badgeHtml('E')}
        <h3 style="margin-top:6px">Alternate Pattern Laboratory</h3>
        <p class="obs-muted">Canonical history remains immutable. Experiments explore causal counterfactuals.</p>
        <div class="obs-field">
          <label for="alt-select">Counterfactual Experiment</label>
          <select id="alt-select" class="obs-select" data-change="alternate">
            ${ALTERNATE_EXPERIMENTS.map(
              (a) => `<option value="${a.id}" ${a.id === exp.id ? 'selected' : ''}>${esc(a.title)}</option>`
            ).join('')}
          </select>
        </div>
        <p><strong>Changed Condition:</strong> ${esc(exp.changedCondition)}</p>
        <p class="obs-muted"><strong>Assumptions:</strong> ${esc(exp.initialAssumptions.join(' '))}</p>
        <ul style="margin:6px 0;padding-left:18px;font-size:12px">
          ${exp.causalChain.map((c) => `<li>${esc(c)}</li>`).join('')}
        </ul>
        <p class="obs-muted"><strong>Limits:</strong> ${esc(exp.uncertaintyAndLimits)}</p>
        <button class="obs-btn" data-action="return-canon">Return to Protected Canon</button>
      </div>
    `;
  }

  private renderChronologyPanel(state: Readonly<ObservatoryState>): string {
    const ch = this.patternEngine.getCharacter(state.selectedCharacterId);
    const book = NOVEL_BOOKS.find((b) => b.id === state.selectedBookId) ?? NOVEL_BOOKS[1];

    return `
      <div class="obs-section">
        <h3>15-Book Narrative Reconstruction</h3>
        <div class="obs-field">
          <label for="book-select">Select Novel</label>
          <select id="book-select" class="obs-select" data-change="book">
            ${NOVEL_BOOKS.map(
              (b) => `<option value="${b.id}" ${b.id === book.id ? 'selected' : ''}>${b.order === 0 ? 'Prequel' : `Book ${b.order}`}: ${esc(b.title)}</option>`
            ).join('')}
          </select>
        </div>
        <p>${esc(book.historicalContext)}</p>
        <p class="obs-muted"><strong>Events:</strong> ${esc(book.significantEvents.join(' • '))}</p>
        <p class="obs-muted"><strong>Consequences:</strong> ${esc(book.institutionalConsequences)}</p>
      </div>
      <div class="obs-section">
        <h3>Character Perspective Comparison</h3>
        <div class="obs-field">
          <label for="char-select">Character</label>
          <select id="char-select" class="obs-select" data-change="character">
            ${CHARACTER_THREADS.map(
              (c) => `<option value="${c.id}" ${c.id === ch.id ? 'selected' : ''}>${esc(c.name)}</option>`
            ).join('')}
          </select>
        </div>
        <p>${esc(ch.historicalConsequence)}</p>
        ${ch.perspectives
          .map(
            (p) => `
          <div style="border-top:1px solid var(--border-subtle);padding:6px 0">
            <strong>${esc(p.periodLabel)}</strong>
            <p class="obs-muted"><strong>Occurred:</strong> ${esc(p.whatOccurred)}</p>
            <p class="obs-muted"><strong>Believed:</strong> ${esc(p.characterBelieved)}</p>
            <p class="obs-muted"><strong>Revealed Later:</strong> ${esc(p.revealedLater)}</p>
          </div>`
          )
          .join('')}
      </div>
      <div class="obs-section">
        <h3>The Thirteen Forsaken</h3>
        ${THIRTEEN_FORSAKEN.map(
          (f) => `
          <div style="border-top:1px solid var(--border-subtle);padding:4px 0;font-size:12px">
            <strong>${esc(f.chosenName)}</strong> (${esc(f.originalName)}) — ${esc(f.originalRole)}
          </div>`
        ).join('')}
      </div>
    `;
  }

  private renderEvidenceSection(_state: Readonly<ObservatoryState>): string {
    const era = this.stateManager.getActiveEra();
    const sources = getSourcesByIds(era.sourceIds);
    return `
      <div class="obs-section" data-testid="evidence-layer">
        <h4>Source Evidence Register</h4>
        <p class="obs-muted">TV adaptations are treated as a separate continuity and excluded from novel canon.</p>
        ${sources
          .map(
            (s) => `
          <div style="border-top:1px solid var(--border-subtle);padding:4px 0;font-size:12px">
            <strong>${esc(s.title)}</strong> (${s.year}) — ${esc(s.relevantScope)}
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  private renderJourneyBanner(state: Readonly<ObservatoryState>): void {
    if (!state.activeJourneyId) {
      this.journeyEl.style.display = 'none';
      return;
    }
    const journey = GUIDED_JOURNEYS.find((j) => j.id === state.activeJourneyId);
    if (!journey) {
      this.journeyEl.style.display = 'none';
      return;
    }
    const step = journey.steps[state.activeJourneyStep] ?? journey.steps[0];
    this.journeyEl.style.display = 'block';
    this.journeyEl.innerHTML = `
      <div class="obs-row" style="justify-content:space-between">
        <strong>${esc(journey.title)} (${state.activeJourneyStep + 1}/${journey.steps.length})</strong>
        <button class="obs-btn" data-action="exit-journey">Exit</button>
      </div>
      <h4 style="margin:6px 0 4px 0;color:var(--accent-gold)">${esc(step.title)}</h4>
      <p style="margin:0 0 8px 0;font-size:12.5px">${esc(step.narration)}</p>
      <p class="obs-muted" style="margin:0 0 8px 0">${esc(step.evidenceNote)}</p>
      <div class="obs-row">
        <button class="obs-btn" data-action="prev-journey" ${state.activeJourneyStep === 0 ? 'disabled' : ''}>Prev</button>
        <button class="obs-btn" data-action="next-journey">${state.activeJourneyStep >= journey.steps.length - 1 ? 'Finish' : 'Next'}</button>
      </div>
    `;
  }

  private renderDock(state: Readonly<ObservatoryState>): void {
    const modes: { id: ObservatoryViewMode; label: string; scale: 1 | 2 | 3 | 5 | 6 | 7 }[] = [
      { id: 'cosmology', label: 'Wheel & Pattern', scale: 2 },
      { id: 'atlas', label: 'Historical Atlas', scale: 3 },
      { id: 'palimpsest', label: 'Palimpsest Worlds', scale: 5 },
      { id: 'chronology', label: 'Characters & Novels', scale: 4 as unknown as 5 },
      { id: 'one-power', label: 'One Power', scale: 6 },
      { id: 'metaphysical', label: 'Tel’aran’rhiod & Ways', scale: 6 },
      { id: 'artifact', label: 'Artifacts', scale: 7 },
      { id: 'speculative', label: 'Unwritten Ages', scale: 5 },
      { id: 'turnings', label: 'Infinite Turnings', scale: 2 },
      { id: 'alternate', label: 'Alternate Pattern', scale: 3 },
    ];

    this.dockTabEl.classList.toggle('hidden', state.dockOpen);
    this.dockTabEl.innerHTML = `<span><strong>Worlds &amp; Timeline ▴</strong></span><span class="obs-muted">${esc(this.getDrawerTitle(state))}</span>`;

    this.dockEl.classList.toggle('collapsed', !state.dockOpen);
    this.dockEl.innerHTML = `
      <div class="obs-mode-tabs">
        ${modes
          .map(
            (m) =>
              `<button class="obs-btn ${state.viewMode === m.id ? 'active' : ''}" data-mode="${m.id}">${esc(m.label)}</button>`
          )
          .join('')}
        <button class="obs-btn" data-action="toggle-dock" style="margin-left:auto" aria-label="Hide Worlds and Timeline">▾ Hide</button>
      </div>
      <div class="obs-era-bar">
        <span class="obs-muted" style="font-size:11px">Timeline:</span>
        ${HISTORICAL_ERAS.map(
          (e) =>
            `<button class="obs-btn obs-era-btn ${state.eraId === e.id ? 'active' : ''}" data-era="${e.id}">${esc(e.name)}</button>`
        ).join('')}
      </div>
    `;
  }

  private renderModal(): void {
    if (this.modalKind === 'none') {
      this.modalBackdropEl.classList.add('hidden');
      this.modalBackdropEl.innerHTML = '';
      return;
    }

    this.modalBackdropEl.classList.remove('hidden');
    const state = this.stateManager.getState();

    let body = '';
    let title = '';
    if (this.modalKind === 'journal') {
      title = 'Discovery Journal';
      const canon = this.journal.getCanonical();
      const spec = this.journal.getSpeculative();
      body = `
        <div class="obs-row" style="justify-content:space-between">
          <span class="obs-muted">Canonical: ${canon.length} • Speculative/Alternate: ${spec.length}</span>
          <div class="obs-row">
            <button class="obs-btn" data-action="export-journal">Export Journal JSON</button>
            <button class="obs-btn obs-btn-danger" data-action="reset-journal">Reset Journal</button>
          </div>
        </div>
        ${
          this.journal.getAll().length === 0
            ? '<p class="obs-muted">Explore Ages, locations, artifacts, and Turnings to populate your Discovery Journal.</p>'
            : this.journal
                .getAll()
                .map(
                  (r) => `
              <div class="obs-section">
                ${badgeHtml(r.classification)}
                <strong style="margin-left:6px">${esc(r.title)}</strong>
                <p class="obs-muted">${esc(r.summary)}</p>
              </div>`
                )
                .join('')
        }
      `;
    } else if (this.modalKind === 'experiences') {
      title = 'Twenty Signature Experiences';
      body = SIGNATURE_EXPERIENCES.map(
        (exp) => `
        <div class="obs-section">
          <div class="obs-row" style="justify-content:space-between">
            <strong>${exp.number} — ${esc(exp.title)}</strong>
            <div class="obs-row">
              ${badgeHtml(exp.classification)}
              <button class="obs-btn" data-launch-exp="${exp.number}">Enter</button>
            </div>
          </div>
          <p class="obs-muted">${esc(exp.summary)}</p>
        </div>`
      ).join('');
    } else if (this.modalKind === 'settings') {
      title = 'Observatory Settings, Accessibility & Diagnostics';
      const diag = this.director.getDiagnostics();
      body = `
        <div class="obs-section">
          <h4>Rendering Quality</h4>
          <div class="obs-row">
            ${(['low', 'medium', 'high'] as QualityPreset[])
              .map(
                (q) =>
                  `<button class="obs-btn ${state.quality === q ? 'active' : ''}" data-quality="${q}">${q.toUpperCase()}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="obs-section">
          <h4>Accessibility & Migraine Mode</h4>
          <div class="obs-row">
            <button class="obs-btn ${state.migraineMode ? 'active' : ''}" data-action="toggle-migraine">Migraine Mode: ${state.migraineMode ? 'ON' : 'OFF'}</button>
            <button class="obs-btn ${state.reducedMotion ? 'active' : ''}" data-action="toggle-reduced">Reduced Motion: ${state.reducedMotion ? 'ON' : 'OFF'}</button>
          </div>
        </div>
        <div class="obs-section">
          <h3>Audio Controls</h3>
          <div class="obs-field">
            <label for="master-vol-slider">Master Volume: ${Math.round(state.masterVolume * 100)}%</label>
            <input id="master-vol-slider" type="range" min="0" max="1" step="0.05" value="${state.masterVolume}" data-input="master-vol" />
          </div>
          <div class="obs-field">
            <label for="music-vol-slider">Music Motif Volume: ${Math.round(state.musicVolume * 100)}%</label>
            <input id="music-vol-slider" type="range" min="0" max="1" step="0.05" value="${state.musicVolume}" data-input="music-vol" />
          </div>
          <div class="obs-field">
            <label for="ambience-vol-slider">Environmental Ambience: ${Math.round(state.ambienceVolume * 100)}%</label>
            <input id="ambience-vol-slider" type="range" min="0" max="1" step="0.05" value="${state.ambienceVolume}" data-input="ambience-vol" />
          </div>
        </div>
        <div class="obs-section" data-testid="diagnostics-readout">
          <h4>Runtime Diagnostics</h4>
          <p class="obs-muted">FPS: ${diag.fps} | Frame: ${diag.frameTimeMs} ms | Draw Calls: ${diag.drawCalls} | Triangles: ${diag.triangles} | Geometries: ${diag.geometries} | Listeners: ${this.stateManager.getListenerCount()}</p>
        </div>
      `;
    }

    this.modalBackdropEl.innerHTML = `
      <div class="obs-modal">
        <div class="obs-drawer-header">
          <h2 class="obs-drawer-title">${esc(title)}</h2>
          <button class="obs-btn" data-action="close-modal">Close Dialog</button>
        </div>
        <div class="obs-modal-body">${body}</div>
      </div>
    `;
    this.bindModalEvents();
  }

  private bindEvents(): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.onclick = () => {
        const act = el.dataset.action;
        const st = this.stateManager.getState();
        if (act === 'back') this.stateManager.goBack();
        else if (act === 'toggle-menu') this.stateManager.update({ menuOpen: !st.menuOpen });
        else if (act === 'toggle-evidence') this.stateManager.update({ evidenceLayerOpen: !st.evidenceLayerOpen, inspectorOpen: true, menuOpen: false });
        else if (act === 'toggle-migraine') this.stateManager.update({ migraineMode: !st.migraineMode });
        else if (act === 'toggle-reduced') this.stateManager.update({ reducedMotion: !st.reducedMotion });
        else if (act === 'toggle-audio') this.stateManager.update({ audioEnabled: !st.audioEnabled });
        else if (act === 'toggle-inspector') {
          const nextOpen = !st.inspectorOpen;
          const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
          this.stateManager.update({ inspectorOpen: nextOpen, ...(nextOpen && isMobile ? { dockOpen: false } : {}) });
        } else if (act === 'toggle-dock') {
          const nextOpen = !st.dockOpen;
          const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
          this.stateManager.update({ dockOpen: nextOpen, ...(nextOpen && isMobile ? { inspectorOpen: false } : {}) });
        }
        else if (act === 'toggle-cleansing') {
          this.stateManager.update({ saidinCleansed: !st.saidinCleansed });
          this.journal.markExperience('14', 'The Power Made Clean', 'A');
        } else if (act === 'return-canon') this.stateManager.returnToProtectedCanon();
        else if (act === 'random-turning') {
          const seed = `turning-${Math.floor(100 + Math.random() * 899)}`;
          this.stateManager.update({ turningSeed: seed });
          this.journal.markExperience('19', 'Another Turning', 'E');
        } else if (act === 'open-journal') {
          this.stateManager.update({ menuOpen: false });
          this.modalKind = 'journal';
          this.renderModal();
        } else if (act === 'open-experiences') {
          this.stateManager.update({ menuOpen: false });
          this.modalKind = 'experiences';
          this.renderModal();
        } else if (act === 'open-settings') {
          this.stateManager.update({ menuOpen: false });
          this.modalKind = 'settings';
          this.renderModal();
        } else if (act === 'exit-journey') {
          this.stateManager.update({ activeJourneyId: null, activeJourneyStep: 0 });
        } else if (act === 'prev-journey') {
          this.stepJourney(-1);
        } else if (act === 'next-journey') {
          this.stepJourney(1);
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-mode]').forEach((el) => {
      el.onclick = () => {
        const mode = el.dataset.mode as ObservatoryViewMode;
        const scaleMap: Record<ObservatoryViewMode, ObservatoryState['scale']> = {
          cosmology: 2,
          atlas: 3,
          palimpsest: 5,
          chronology: 4,
          'one-power': 6,
          metaphysical: 6,
          artifact: 7,
          speculative: 5,
          turnings: 2,
          alternate: 3,
        };
        this.stateManager.update({ viewMode: mode, scale: scaleMap[mode] }, true);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-era]').forEach((el) => {
      el.onclick = () => {
        const eraId = el.dataset.era as ObservatoryState['eraId'];
        this.stateManager.update({ eraId }, true);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-select-age]').forEach((el) => {
      el.onclick = () => {
        const idx = Number(el.dataset.selectAge);
        const age = SEVEN_AGES.find((a) => a.index === idx);
        if (age) {
          this.stateManager.update({ ageIndex: idx, eraId: age.defaultEraId as ObservatoryState['eraId'] }, true);
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-thread-depth]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update({ followThreadDepth: Number(el.dataset.threadDepth) });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-open-palimpsest]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update(
          {
            viewMode: 'palimpsest',
            scale: 5,
            palimpsestSiteId: el.dataset.openPalimpsest!,
            palimpsestEraIndex: 0,
          },
          true
        );
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pal-era]').forEach((el) => {
      el.onclick = () => {
        const idx = Number(el.dataset.palEra);
        const site = PALIMPSEST_SITES.find((s) => s.id === this.stateManager.getState().palimpsestSiteId);
        const eraId = site?.states[idx]?.eraId;
        this.stateManager.update({ palimpsestEraIndex: idx, ...(eraId ? { eraId } : {}) }, true);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-realm]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update({ metaphysicalRealm: el.dataset.realm as ObservatoryState['metaphysicalRealm'] }, true);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-art-age]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update({ artifactContextAge: Number(el.dataset.artAge) as 2 | 3 });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-start-journey]').forEach((el) => {
      el.onclick = () => this.startJourney(el.dataset.startJourney!);
    });

    this.root.querySelectorAll<HTMLElement>('[data-weave-mode]').forEach((el) => {
      el.onclick = () => {
        this.weaveLabMode = el.dataset.weaveMode as typeof this.weaveLabMode;
        this.render(this.stateManager.getState());
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-toggle-power]').forEach((el) => {
      el.onclick = () => {
        const p = el.dataset.togglePower!;
        if (this.selectedPowers.has(p)) this.selectedPowers.delete(p);
        else this.selectedPowers.add(p);
        this.render(this.stateManager.getState());
      };
    });

    this.root.querySelectorAll<HTMLSelectElement>('[data-change]').forEach((sel) => {
      sel.onchange = () => {
        const kind = sel.dataset.change;
        if (kind === 'palimpsest-site') {
          this.stateManager.update({ palimpsestSiteId: sel.value, palimpsestEraIndex: 0 }, true);
        } else if (kind === 'artifact') {
          this.stateManager.update({ selectedArtifactId: sel.value }, true);
          this.journal.record({
            id: `art-${sel.value}`,
            kind: 'artifact',
            title: sel.options[sel.selectedIndex].text,
            classification: 'A',
            summary: 'Inspected in Artifact Lineage Engine.',
            sourceIds: [],
          });
        } else if (kind === 'character') {
          this.stateManager.update({ selectedCharacterId: sel.value });
        } else if (kind === 'book') {
          this.stateManager.update({ selectedBookId: sel.value });
        } else if (kind === 'speculative') {
          this.stateManager.update({ selectedSpeculativeId: sel.value }, true);
        } else if (kind === 'alternate') {
          this.stateManager.update({ selectedAlternateId: sel.value }, true);
        } else if (kind === 'revelation') {
          this.stateManager.update({ activeRevelationId: sel.value, revelationStep: 0 });
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-atlas-layer]').forEach((el) => {
      el.onclick = () => {
        const key = el.dataset.atlasLayer as keyof ObservatoryState['atlasLayers'];
        const cur = this.stateManager.getState().atlasLayers;
        this.stateManager.update({
          atlasLayers: { ...cur, [key]: !cur[key] },
        });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rev-step]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update({ revelationStep: Number(el.dataset.revStep) });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rev-enter]').forEach((el) => {
      el.onclick = () => {
        const siteId = el.dataset.revEnter!;
        const eraId = el.dataset.revEra as ObservatoryState['eraId'];
        const site = PALIMPSEST_SITES.find((s) => s.id === siteId);
        const eraIdx = site ? Math.max(0, site.states.findIndex((st) => st.eraId === eraId)) : 0;
        this.stateManager.update(
          {
            viewMode: 'palimpsest',
            scale: 5,
            palimpsestSiteId: siteId,
            palimpsestEraIndex: eraIdx,
            eraId,
          },
          true
        );
      };
    });

    this.root.querySelectorAll<HTMLInputElement>('[data-input]').forEach((inp) => {
      inp.oninput = () => {
        const kind = inp.dataset.input;
        if (kind === 'breaking-blend') this.stateManager.update({ breakingBlend: Number(inp.value) });
        else if (kind === 'dream-shift') this.stateManager.update({ dreamPerceptionShift: Number(inp.value) });
        else if (kind === 'turning-seed') this.stateManager.update({ turningSeed: inp.value });
        else if (kind === 'compare-seed') this.stateManager.update({ compareTurningSeed: inp.value });
      };
    });

    this.root.querySelectorAll<HTMLInputElement>('[data-collapse-id]').forEach((inp) => {
      inp.oninput = () => {
        this.collapseValues[inp.dataset.collapseId!] = Number(inp.value);
        this.render(this.stateManager.getState());
      };
    });
  }

  private bindModalEvents(): void {
    this.modalBackdropEl.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.onclick = () => {
        const act = el.dataset.action;
        if (act === 'close-modal') {
          this.modalKind = 'none';
          this.renderModal();
        } else if (act === 'export-journal') {
          const blob = new Blob([this.journal.exportJson()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'wot_discovery_journal.json';
          a.click();
          URL.revokeObjectURL(url);
        } else if (act === 'reset-journal') {
          this.journal.reset();
        } else if (act === 'toggle-migraine') {
          this.stateManager.update({ migraineMode: !this.stateManager.getState().migraineMode });
          this.renderModal();
        } else if (act === 'toggle-reduced') {
          this.stateManager.update({ reducedMotion: !this.stateManager.getState().reducedMotion });
          this.renderModal();
        }
      };
    });

    this.modalBackdropEl.querySelectorAll<HTMLElement>('[data-quality]').forEach((el) => {
      el.onclick = () => {
        this.stateManager.update({ quality: el.dataset.quality as QualityPreset });
        this.renderModal();
      };
    });

    this.modalBackdropEl.querySelectorAll<HTMLInputElement>('[data-input]').forEach((inp) => {
      inp.oninput = () => {
        const kind = inp.dataset.input;
        if (kind === 'master-vol') this.stateManager.update({ masterVolume: Number(inp.value) });
        else if (kind === 'music-vol') this.stateManager.update({ musicVolume: Number(inp.value) });
        else if (kind === 'ambience-vol') this.stateManager.update({ ambienceVolume: Number(inp.value) });
      };
    });

    this.modalBackdropEl.querySelectorAll<HTMLElement>('[data-launch-exp]').forEach((el) => {
      el.onclick = () => {
        const num = el.dataset.launchExp!;
        const exp = SIGNATURE_EXPERIENCES.find((e) => e.number === num);
        if (!exp) return;
        this.journal.markExperience(exp.number, exp.title, exp.classification);
        const site = exp.targetSiteId ? PALIMPSEST_SITES.find((s) => s.id === exp.targetSiteId) : undefined;
        const eraIdx = site ? Math.max(0, site.states.findIndex((st) => st.eraId === exp.targetEraId)) : 0;

        this.stateManager.update(
          {
            viewMode: exp.targetViewMode,
            eraId: exp.targetEraId,
            ...(exp.targetSiteId ? { palimpsestSiteId: exp.targetSiteId, palimpsestEraIndex: eraIdx } : {}),
            ...(exp.targetArtifactId ? { selectedArtifactId: exp.targetArtifactId } : {}),
            ...(exp.targetRealm ? { metaphysicalRealm: exp.targetRealm } : {}),
            ...(exp.targetSpeculativeId ? { selectedSpeculativeId: exp.targetSpeculativeId } : {}),
          },
          true
        );
        this.modalKind = 'none';
        this.renderModal();
      };
    });
  }

  private startJourney(id: string): void {
    const j = GUIDED_JOURNEYS.find((x) => x.id === id);
    if (!j || j.steps.length === 0) return;
    this.applyJourneyStep(j.id, 0);
  }

  private stepJourney(delta: number): void {
    const st = this.stateManager.getState();
    if (!st.activeJourneyId) return;
    const j = GUIDED_JOURNEYS.find((x) => x.id === st.activeJourneyId);
    if (!j) return;
    const nextIdx = st.activeJourneyStep + delta;
    if (nextIdx >= j.steps.length || nextIdx < 0) {
      this.stateManager.update({ activeJourneyId: null, activeJourneyStep: 0 });
      return;
    }
    this.applyJourneyStep(j.id, nextIdx);
  }

  private applyJourneyStep(journeyId: string, stepIndex: number): void {
    const j = GUIDED_JOURNEYS.find((x) => x.id === journeyId);
    const step = j?.steps[stepIndex];
    if (!j || !step) return;
    const site = step.palimpsestSiteId ? PALIMPSEST_SITES.find((s) => s.id === step.palimpsestSiteId) : undefined;
    const eraIdx = site ? Math.max(0, site.states.findIndex((st) => st.eraId === step.eraId)) : 0;

    this.stateManager.update(
      {
        activeJourneyId: journeyId,
        activeJourneyStep: stepIndex,
        viewMode: step.viewMode,
        scale: step.scale,
        eraId: step.eraId,
        ...(step.palimpsestSiteId ? { palimpsestSiteId: step.palimpsestSiteId, palimpsestEraIndex: eraIdx } : {}),
        ...(step.artifactId ? { selectedArtifactId: step.artifactId } : {}),
        ...(step.characterId ? { selectedCharacterId: step.characterId } : {}),
        ...(step.metaphysicalRealm ? { metaphysicalRealm: step.metaphysicalRealm } : {}),
        ...(step.speculativeScenarioId ? { selectedSpeculativeId: step.speculativeScenarioId } : {}),
      },
      true
    );
  }

  public dispose(): void {
    this.unsubscribeState();
    this.unsubscribeJournal();
    this.viewportEl.removeEventListener('click', this.onCanvasClickBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
  }
}

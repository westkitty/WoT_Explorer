import { describe, expect, it } from 'vitest';
import { HISTORICAL_ERAS, NOVEL_BOOKS, SEVEN_AGES } from '../src/data/ages';
import { ARTIFACTS } from '../src/data/artifacts';
import { ATLAS_LOCATIONS } from '../src/data/atlas';
import {
  CARTOGRAPHIC_REVELATIONS,
  MOUNTAIN_RANGES,
  POLITICAL_TERRITORIES,
  RIVER_SYSTEMS,
} from '../src/data/cartography';
import { CHARACTER_THREADS, THIRTEEN_FORSAKEN } from '../src/data/characters';
import { GUIDED_JOURNEYS, SIGNATURE_EXPERIENCES } from '../src/data/journeys';
import { PALIMPSEST_SITES } from '../src/data/palimpsests';
import { SOURCE_REGISTER } from '../src/data/sources';
import {
  ALTERNATE_EXPERIMENTS,
  compareTurnings,
  generateTurning,
  SPECULATIVE_SCENARIOS,
} from '../src/data/speculative';
import { DiscoveryJournal } from '../src/state/DiscoveryJournal';
import { PatternEngine } from '../src/state/PatternEngine';
import { WorldStateManager } from '../src/state/WorldStateManager';

describe('The Wheel of Time — Echoes of the Pattern Core Contracts', () => {
  it('defines 7 Ages with documented Ages 2 & 3 and non-invented Ages 5-7', () => {
    expect(SEVEN_AGES).toHaveLength(7);
    expect(SEVEN_AGES[1].classification).toBe('A');
    expect(SEVEN_AGES[2].classification).toBe('A');
    expect(SEVEN_AGES[4].classification).toBe('D');
    expect(SEVEN_AGES[5].classification).toBe('D');
    expect(SEVEN_AGES[6].classification).toBe('D');
  });

  it('includes all 15 novels (New Spring + Books 1-14) and all 13 Forsaken', () => {
    expect(NOVEL_BOOKS).toHaveLength(15);
    expect(THIRTEEN_FORSAKEN).toHaveLength(13);
    expect(CHARACTER_THREADS.length).toBeGreaterThanOrEqual(18);
    expect(SOURCE_REGISTER.length).toBeGreaterThanOrEqual(17);
  });

  it('includes all 20 Signature Experiences, 9 Guided Journeys, 9 Artifacts, and 6 Palimpsest Sites', () => {
    expect(SIGNATURE_EXPERIENCES).toHaveLength(20);
    expect(GUIDED_JOURNEYS).toHaveLength(9);
    expect(ARTIFACTS).toHaveLength(9);
    expect(PALIMPSEST_SITES).toHaveLength(6);
  });

  it('keeps Atlas location states aligned with historical chronology', () => {
    const manetheren = ATLAS_LOCATIONS.find((l) => l.id === 'manetheren-two-rivers')!;
    const tenNationsState = manetheren.states.find((s) => s.eraId === 'ten-nations')!;
    const thirdAgeState = manetheren.states.find((s) => s.eraId === 'third-age-eve')!;
    expect(tenNationsState.condition).toBe('prosperous');
    expect(thirdAgeState.displayName).toContain('Two Rivers');

    const malkier = ATLAS_LOCATIONS.find((l) => l.id === 'malkier')!;
    const malkierThird = malkier.states.find((s) => s.eraId === 'third-age-eve')!;
    expect(malkierThird.condition).toBe('blight-consumed');
  });

  it('keeps canonical data immutable when entering Alternate Pattern or Speculative modes', () => {
    const mgr = new WorldStateManager();
    const initialCanonEraCount = HISTORICAL_ERAS.length;
    mgr.update({ viewMode: 'alternate', selectedAlternateId: ALTERNATE_EXPERIMENTS[0].id });
    expect(mgr.getState().worldContext).toBe('alternate');
    expect(mgr.getActiveClassification()).toBe('E');

    mgr.update({ viewMode: 'speculative', selectedSpeculativeId: SPECULATIVE_SCENARIOS[0].id });
    expect(mgr.getState().worldContext).toBe('speculative');
    expect(mgr.getActiveClassification()).toBe('E');

    mgr.returnToProtectedCanon();
    expect(mgr.getState().worldContext).toBe('canonical');
    expect(HISTORICAL_ERAS).toHaveLength(initialCanonEraCount);
  });

  it('generates deterministic, reproducible 7-Age Turnings and compares two Turnings', () => {
    const t1 = generateTurning('alpha-777');
    const t2 = generateTurning('alpha-777');
    const t3 = generateTurning('beta-999');

    expect(t1.ages).toHaveLength(7);
    expect(t1).toEqual(t2);
    expect(t1.classification).toBe('E');
    expect(t1.turningTitle).not.toBe(t3.turningTitle);

    const diff = compareTurnings(t1, t3);
    expect(diff.structuralNotes.length).toBeGreaterThanOrEqual(4);
  });

  it('builds 4 progressive stages in PatternEngine Follow a Thread', () => {
    const engine = new PatternEngine();
    const stages = engine.getThreadStages('rand-althor');
    expect(stages).toHaveLength(4);
    expect(stages[0].label).toBe('Personal Thread');
    expect(stages[3].label).toBe('Civilization-Scale Consequence');
  });

  it('records and separates Canonical and Speculative entries in DiscoveryJournal', () => {
    const journal = new DiscoveryJournal();
    journal.reset();
    journal.record({
      id: 'loc-tar-valon',
      kind: 'location',
      title: 'Tar Valon',
      classification: 'A',
      summary: 'Seat of the White Tower',
      sourceIds: ['bwb'],
    });
    journal.record({
      id: 'spec-1',
      kind: 'speculative',
      title: 'Age of Machines',
      classification: 'E',
      summary: 'Speculative scenario',
      sourceIds: [],
    });
    expect(journal.getCanonical()).toHaveLength(1);
    expect(journal.getSpeculative()).toHaveLength(1);
    expect(JSON.parse(journal.exportJson()).records).toHaveLength(2);
  });

  it('provides shared cartography source of truth and Cartographic Revelations', () => {
    expect(MOUNTAIN_RANGES.length).toBeGreaterThanOrEqual(4);
    expect(RIVER_SYSTEMS.length).toBeGreaterThanOrEqual(5);
    expect(POLITICAL_TERRITORIES.length).toBeGreaterThanOrEqual(6);
    expect(CARTOGRAPHIC_REVELATIONS).toHaveLength(4);

    const vsaine = ATLAS_LOCATIONS.find((l) => l.id === 'paaran-disen')!;
    expect(vsaine.name).toContain('V’saine');

    const mgr = new WorldStateManager();
    expect(mgr.getState().atlasLayers.rivers).toBe(true);
    mgr.update({
      atlasLayers: { ...mgr.getState().atlasLayers, rivers: false },
      revelationStep: 2,
    });
    expect(mgr.getState().atlasLayers.rivers).toBe(false);
    expect(mgr.getState().revelationStep).toBe(2);
  });
});

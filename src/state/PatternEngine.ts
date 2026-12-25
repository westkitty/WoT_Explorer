import { ATLAS_LOCATIONS } from '../data/atlas';
import { CHARACTER_THREADS } from '../data/characters';
import { ARTIFACTS } from '../data/artifacts';
import { CharacterThread, KnowledgeClass } from '../types/domain';

export interface ThreadStage {
  readonly depth: number; // 0: Individual, 1: Immediate Relationships, 2: Locations & Artifacts, 3: Historical Consequence
  readonly label: string;
  readonly summary: string;
  readonly items: readonly { id: string; title: string; detail: string; classification: KnowledgeClass }[];
}

export class PatternEngine {
  public getCharacter(id: string): CharacterThread {
    return CHARACTER_THREADS.find((c) => c.id === id) ?? CHARACTER_THREADS[0];
  }

  public getThreadStages(characterId: string): readonly ThreadStage[] {
    const ch = this.getCharacter(characterId);

    const relatedChars = ch.relatedCharacterIds
      .map((rid) => CHARACTER_THREADS.find((c) => c.id === rid))
      .filter((c): c is CharacterThread => Boolean(c));

    const relatedLocs = ch.associatedLocations
      .map((lid) => ATLAS_LOCATIONS.find((l) => l.id === lid))
      .filter((l): l is NonNullable<typeof l> => Boolean(l));

    const relatedArtifacts = ARTIFACTS.filter((a) =>
      a.associatedLocations.some((loc) => ch.associatedLocations.includes(loc))
    );

    return [
      {
        depth: 0,
        label: 'Personal Thread',
        summary: `${ch.name} (${ch.titles.join(', ')}) — individual thread in Age(s) ${ch.agePresence.join(', ')}.`,
        items: [
          {
            id: ch.id,
            title: ch.name,
            detail: `Affiliations: ${ch.institutionalAffiliations.join(', ')}`,
            classification: ch.classification,
          },
        ],
      },
      {
        depth: 1,
        label: 'Interwoven Relationships',
        summary: `${relatedChars.length} primary threads intersect directly with ${ch.name}.`,
        items: relatedChars.map((rc) => ({
          id: rc.id,
          title: rc.name,
          detail: rc.titles[0] ?? 'Documented figure',
          classification: rc.classification,
        })),
      },
      {
        depth: 2,
        label: 'Regional Anchors & Artifacts',
        summary: `Geography and artifacts shaped by or connected to ${ch.name}’s path.`,
        items: [
          ...relatedLocs.map((loc) => ({
            id: loc.id,
            title: loc.name,
            detail: loc.region,
            classification: 'A' as KnowledgeClass,
          })),
          ...relatedArtifacts.slice(0, 3).map((art) => ({
            id: art.id,
            title: art.name,
            detail: art.functionalExplanation,
            classification: art.classification,
          })),
        ],
      },
      {
        depth: 3,
        label: 'Civilization-Scale Consequence',
        summary: ch.historicalConsequence,
        items: [
          {
            id: `${ch.id}-consequence`,
            title: 'Pattern Outcome',
            detail: ch.historicalConsequence + (ch.rebirthNote ? ` (${ch.rebirthNote})` : ''),
            classification: ch.classification,
          },
        ],
      },
    ];
  }
}

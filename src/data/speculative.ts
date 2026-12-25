import {
  AlternateExperiment,
  GeneratedAgeSummary,
  GeneratedTurning,
  SpeculativeScenario,
} from '../types/domain';

export const SPECULATIVE_SCENARIOS: readonly SpeculativeScenario[] = Object.freeze([
  {
    id: 'age-forgotten-power',
    title: 'Scenario A — The Age of Forgotten Power',
    subtitle: 'Undocumented Age Reconstruction (Classification D/E)',
    classification: 'E',
    premise:
      'Channeling becomes vanishingly rare—dismissed as folklore—while surviving Age-2/3 ter’angreal are excavated and repurposed as sacred altar pieces.',
    causalLogic:
      'Without living channelers or standing flows, complex tools appear inert or capricious; societies build liturgical explanations around unpredictable resonance.',
    architecturalFamily: 'speculative-forgotten',
    institutionalStructure: 'Guilds of Relic-Keepers who guard inert crystal conduits without knowing what Power once flowed through them.',
    relationshipToChanneling: 'Absent or feared as an archaic myth of "the Singing Stones."',
    motifTransformation: 'A Third Age ter’angreal warning beacon becomes a seasonal harvest oracle.',
    discoveryPrompt: 'Inspect the Relic Sanctuary: the central monolith is a weathered Third Age Gateway anchor.',
    skyTop: '#1c2a38',
    skyHorizon: '#b89f82',
    accentColor: '#c9a66b',
  },
  {
    id: 'age-rediscovery',
    title: 'Scenario B — The Age of Rediscovery',
    subtitle: 'Undocumented Age Reconstruction (Classification D/E)',
    classification: 'E',
    premise:
      'Scholars in a maritime republic independently rediscover harmonic resonance and basic spirit-weaving, unaware that earlier Ages mastered them millennia ago.',
    causalLogic:
      'New terminology ("Harmonic Threads" instead of "Weaves") conceals structural continuity with the True Source.',
    architecturalFamily: 'speculative-rediscovery',
    institutionalStructure: 'Coastal Academies of Resonance.',
    relationshipToChanneling: 'Treated as an empirical branch of natural philosophy rather than mystical gift.',
    motifTransformation: 'The ancient Flame & Fang emblem reappears as a mathematical balance symbol.',
    discoveryPrompt: 'Observe how identical geometric principles emerge under entirely new names.',
    skyTop: '#1a425e',
    skyHorizon: '#d4e2d9',
    accentColor: '#5ec4b6',
  },
  {
    id: 'age-machines',
    title: 'Scenario C — The Age of Machines',
    subtitle: 'Undocumented Age Reconstruction (Classification D/E)',
    classification: 'E',
    premise:
      'A non-channeling industrial and computational civilization builds orbital arrays and deep-earth reactors, yet encounters anomalous Pattern-thinness readings it cannot model.',
    causalLogic:
      'Material science advances independently of the One Power, proving that technological ages need not resemble the Age of Legends.',
    architecturalFamily: 'speculative-machines',
    institutionalStructure: 'Continental Sensor Syndicates & Atmospheric Arcologies.',
    relationshipToChanneling: 'Unknown; anomalies near ancient Bore-like sites are logged as "quantum vacuum shear."',
    motifTransformation: 'Legends of "The Dragon" survive only as a folkloric comet-omen.',
    discoveryPrompt: 'Scan the Sensor Array: the deep-crust anomaly sits directly atop a forgotten Age-2 ruin.',
    skyTop: '#101824',
    skyHorizon: '#587894',
    accentColor: '#76b5ff',
  },
  {
    id: 'age-silence',
    title: 'Scenario D — The Age of Silence',
    subtitle: 'Undocumented Age Reconstruction (Classification D/E)',
    classification: 'E',
    premise:
      'A post-catastrophe era whose written records perished; the Observatory reconstructs its existence solely from stratigraphy, pollen cores, and fused stone.',
    causalLogic:
      'Absence of narrative is itself historical evidence—showing how entire millennia can vanish between remembered Ages.',
    architecturalFamily: 'speculative-silence',
    institutionalStructure: 'Scattered monastic vaults and oral memory-keepers.',
    relationshipToChanneling: 'Unknown from surviving strata.',
    motifTransformation: 'A carved stone wheel with seven spokes found in silt—its meaning unrecorded.',
    discoveryPrompt: 'Examine the Silt Trench: three distinct civilizational layers lie compressed within four meters.',
    skyTop: '#1d1e24',
    skyHorizon: '#707480',
    accentColor: '#9aa4b8',
  },
  {
    id: 'age-return',
    title: 'Scenario E — The Age of Return (The Story That Forgot Itself)',
    subtitle: 'Signature Experience 20 (Classification E)',
    classification: 'E',
    premise:
      'Thousands of years after the Fourth Age, a proud mountain republic honors a hero named "Amon of the Eagle," unaware they are retelling Manetheren’s fall—which itself echoed older Ages.',
    causalLogic:
      'Stories survive institutional death by shedding historical specificity and hardening into civic myth.',
    architecturalFamily: 'speculative-return',
    institutionalStructure: 'Civic Forum of the Eagle.',
    relationshipToChanneling: 'Channeling is remembered only as "the Fire of the Queen."',
    motifTransformation: 'Manetheren → Two Rivers folk song → "Amon of the Eagle" civic liturgy.',
    discoveryPrompt: 'Trace the Red Eagle banner back through three Ages: you remember what the citizens have forgotten.',
    skyTop: '#29374f',
    skyHorizon: '#e0c097',
    accentColor: '#e09f5a',
  },
]);

export const ALTERNATE_EXPERIMENTS: readonly AlternateExperiment[] = Object.freeze([
  {
    id: 'alt-collam-daan-preserved',
    title: 'What if the Collam Daan Archives Survived the Breaking?',
    classification: 'E',
    initialAssumptions: [
      'A fortified stasis vault preserves 40% of Second Age engineering and Healing treatises.',
      'Canonical Third Age geography and the taint on saidin remain unchanged.',
    ],
    changedCondition: 'Written technical manuals survive the Breaking into the Long Recovery.',
    causalChain: [
      'Early White Tower novices retain Five-Power Healing and ter’angreal theory.',
      'Without standing flows, non-channelers still lose direct access, widening the social gulf between Aes Sedai and monarchs.',
      'By 1000 AB, the Ten Nations possess superior logistics, altering Trolloc Wars attrition.',
    ],
    illustrativeOutcomes: [
      'Higher material prosperity in the Westlands, but sharper institutional oligarchy by channelers.',
      'Canon remains untouched; this branch explores knowledge-preservation tradeoffs.',
    ],
    uncertaintyAndLimits: 'Assumes surviving texts remain linguistically intelligible across 3,000 years.',
  },
  {
    id: 'alt-early-black-white-compact',
    title: 'What if Female & Male Channelers Linked Early in the Recovery?',
    classification: 'E',
    initialAssumptions: [
      'The taint on saidin still drives male channelers mad.',
      'A speculative sanctuary attempts controlled linking before gentling.',
    ],
    changedCondition: 'Institutionalized early study of male-female circles.',
    causalChain: [
      'Greater theoretical understanding of saidin/saidar complementarity.',
      'Severe political backlash from nations traumatized by the Breaking.',
      'Potential earlier discovery of taint-filtering hypotheses, though lacking the Choedan Kal.',
    ],
    illustrativeOutcomes: [
      'Demonstrates why Third Age fear of male channeling was politically rational, not merely prejudice.',
    ],
    uncertaintyAndLimits: 'Does not claim the taint could have been cleansed without Shadar Logoth’s counter-evil.',
  },
  {
    id: 'alt-hawkwing-continuity',
    title: 'What if Artur Hawkwing’s Empire Did Not Fracture?',
    classification: 'E',
    initialAssumptions: [
      'Hawkwing survives Ishamael’s poisoning or establishes a clear imperial succession.',
      'Tar Valon remains besieged or forced into exile.',
    ],
    changedCondition: 'Unbroken continental empire from FY 994 onward.',
    causalChain: [
      'No War of the Hundred Years; modern nations (Andor, Cairhien, Tear) never form.',
      'Luthair’s Seanchan expedition remains integrated with the mainland crown.',
      'Unified imperial response to the Dragon Reborn—either rapid mobilization or rigid suppression.',
    ],
    illustrativeOutcomes: [
      'Shows how the Dragon’s prophecies depended on political fragmentation to forge flexible alliances.',
    ],
    uncertaintyAndLimits: 'Speculative counterfactual; ignores Ishamael’s alternate destabilization paths.',
  },
  {
    id: 'alt-manetheren-spared',
    title: 'What if Manetheren Received Timely Relief at the Tarendrelle?',
    classification: 'E',
    initialAssumptions: [
      'Allied Ten Nations forces arrive on Day 6 instead of too late.',
    ],
    changedCondition: 'Manetheren survives the Trolloc Wars as an intact kingdom.',
    causalChain: [
      'The Two Rivers never becomes an isolated pastoral backwater.',
      'Blood of Manetheren remains concentrated in a martial border state rather than hidden in shepherds.',
      'Rand al’Thor’s upbringing—if still placed there—occurs in a politically watchful kingdom.',
    ],
    illustrativeOutcomes: [
      'Highlights how Manetheren’s tragedy paradoxically created the quiet sanctuary where the Dragon could grow unseen.',
    ],
    uncertaintyAndLimits: 'Counterfactual only; canonical Two Rivers history remains protected.',
  },
]);

function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let a = hashSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EPITHETS = [
  'Age of Unbroken Seas',
  'Age of Woven Glass',
  'Age of Iron & Silence',
  'Age of Starlit Looms',
  'Age of Sundered Crowns',
  'Age of Quiet Gardens',
  'Age of Echoing Stones',
  'Age of Deep Memory',
  'Age of Returning Flame',
];

const CIVS = [
  'Pelagic Confederation',
  'Terraced Basin Republics',
  'Highland Resonance Guilds',
  'Nomadic Archive Clans',
  'Arcology Directorate',
  'River-Kingdoms of the Delta',
  'Monastic Observatory Orders',
];

const MOTIFS = [
  'A seven-spoked wheel carved in basalt',
  'A twin-serpent seal of balance',
  'A folk song remembering a fallen mountain city',
  'An unbreakable black-and-white disc',
  'A crystal spire mistaken for a temple',
  'A legend of two halves of one river',
];

const CRISES = [
  'Overreach in extracting an uncomprehended energy source',
  'Slow institutional ossification and loss of archival literacy',
  'Continental fracture following a maritime succession crisis',
  'Climate disruption forcing mass migration into ancient ruins',
  'Rediscovery of forgotten relics sparking a philosophical schism',
];

export function generateTurning(rawSeed: string | number): GeneratedTurning {
  const seed = String(rawSeed).trim() || 'turning-108';
  const rng = createRng(seed);
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];

  const theme = pick([
    'Knowledge outpaces wisdom, collapses into myth, and is rediscovered under new names.',
    'Political unity fractures into regional identities that preserve older ideals in disguise.',
    'Material technology and channeling alternate in dominance across seven epochs.',
  ]);

  const ages: GeneratedAgeSummary[] = [];
  for (let i = 1; i <= 7; i++) {
    const retention = Math.max(0.1, Math.min(0.95, Number((0.25 + rng() * 0.65).toFixed(2))));
    const channelingState =
      retention > 0.65
        ? 'Institutionalized & integrated into civic infrastructure'
        : retention > 0.4
          ? 'Fragmented into rival regional traditions'
          : 'Rare, mythic, or entirely forgotten';
    const techState =
      i % 2 === 1
        ? 'Pre-industrial / maritime or post-collapse agrarian'
        : 'Advanced material & archival engineering';

    ages.push({
      ageIndex: i,
      epithet: `${pick(EPITHETS)} (Turning "${seed}")`,
      dominantCivilization: pick(CIVS),
      channelingState,
      technologyState: techState,
      knowledgeRetention: retention,
      structuralMotif: pick(MOTIFS),
      crisisAndTransition: pick(CRISES),
    });
  }

  return {
    seed,
    classification: 'E',
    turningTitle: `Speculative Turning [${seed}]`,
    recurringTheme: theme,
    ages,
  };
}

export function compareTurnings(a: GeneratedTurning, b: GeneratedTurning): {
  sharedMotifs: string[];
  retentionDeltaAvg: number;
  structuralNotes: string[];
} {
  const motifsA = new Set(a.ages.map((x) => x.structuralMotif));
  const sharedMotifs = b.ages.map((x) => x.structuralMotif).filter((m) => motifsA.has(m));
  const avgA = a.ages.reduce((s, x) => s + x.knowledgeRetention, 0) / a.ages.length;
  const avgB = b.ages.reduce((s, x) => s + x.knowledgeRetention, 0) / b.ages.length;
  const delta = Number((avgB - avgA).toFixed(2));

  return {
    sharedMotifs: Array.from(new Set(sharedMotifs)),
    retentionDeltaAvg: delta,
    structuralNotes: [
      `Turning "${a.seed}" theme: ${a.recurringTheme}`,
      `Turning "${b.seed}" theme: ${b.recurringTheme}`,
      `Average knowledge retention shift: ${delta >= 0 ? '+' : ''}${(delta * 100).toFixed(0)}%`,
      sharedMotifs.length > 0
        ? `Recurring structural motifs appear in both turnings (${sharedMotifs.length} shared), yet their civilizations and crises diverge.`
        : 'No identical motifs surfaced, illustrating how similar structural pressures produce distinct cultural forms.',
    ],
  };
}

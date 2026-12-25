import { DiscoveryRecord, KnowledgeClass } from '../types/domain';

const STORAGE_KEY = 'wot_echoes_pattern_journal_v1';

export class DiscoveryJournal {
  private records = new Map<string, DiscoveryRecord>();
  private completedExperiences = new Set<string>();
  private listeners = new Set<() => void>();

  constructor() {
    this.load();
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  public record(entry: Omit<DiscoveryRecord, 'timestamp'>): void {
    if (!this.records.has(entry.id)) {
      this.records.set(entry.id, { ...entry, timestamp: Date.now() });
      if (entry.kind === 'experience') {
        this.completedExperiences.add(entry.id);
      }
      this.save();
      this.emit();
    }
  }

  public markExperience(number: string, title: string, classification: KnowledgeClass): void {
    this.completedExperiences.add(`exp-${number}`);
    this.record({
      id: `exp-${number}`,
      kind: 'experience',
      title: `${number} — ${title}`,
      classification,
      summary: `Experienced signature discovery ${number}.`,
      sourceIds: [],
    });
  }

  public isExperienceCompleted(number: string): boolean {
    return this.completedExperiences.has(`exp-${number}`);
  }

  public getAll(): readonly DiscoveryRecord[] {
    return Array.from(this.records.values()).sort((a, b) => b.timestamp - a.timestamp);
  }

  public getCanonical(): readonly DiscoveryRecord[] {
    return this.getAll().filter((r) => r.classification === 'A' || r.classification === 'B' || r.classification === 'C');
  }

  public getSpeculative(): readonly DiscoveryRecord[] {
    return this.getAll().filter((r) => r.classification === 'D' || r.classification === 'E');
  }

  public exportJson(): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        records: this.getAll(),
        completedExperiences: Array.from(this.completedExperiences),
      },
      null,
      2
    );
  }

  public reset(): void {
    this.records.clear();
    this.completedExperiences.clear();
    this.save();
    this.emit();
  }

  private save(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            records: Array.from(this.records.values()),
            completedExperiences: Array.from(this.completedExperiences),
          })
        );
      }
    } catch {
      // Persistence failure must never prevent exploration
    }
  }

  private load(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          records?: DiscoveryRecord[];
          completedExperiences?: string[];
        };
        if (Array.isArray(parsed.records)) {
          for (const rec of parsed.records) {
            if (rec && rec.id) this.records.set(rec.id, rec);
          }
        }
        if (Array.isArray(parsed.completedExperiences)) {
          for (const id of parsed.completedExperiences) {
            this.completedExperiences.add(id);
          }
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }
}

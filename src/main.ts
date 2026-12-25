import './styles/observatory.css';
import { AudioEngine } from './audio/AudioEngine';
import { SceneDirector } from './engine/SceneDirector';
import { DiscoveryJournal } from './state/DiscoveryJournal';
import { WorldStateManager } from './state/WorldStateManager';
import { ObservatoryUI } from './ui/ObservatoryUI';

function bootstrap(): void {
  const app = document.getElementById('app');
  if (!app) return;

  const root = document.createElement('div');
  root.className = 'obs-root';

  const viewport = document.createElement('main');
  viewport.className = 'obs-viewport';
  root.appendChild(viewport);
  app.appendChild(root);

  const stateManager = new WorldStateManager();
  const journal = new DiscoveryJournal();
  const audio = new AudioEngine();
  const director = new SceneDirector(viewport, stateManager);
  const ui = new ObservatoryUI(root, stateManager, journal, director, viewport);

  const unsubAudio = stateManager.subscribe((s) => audio.applyState(s));

  // Expose read-only diagnostic hook for automated runtime QA
  (window as unknown as Record<string, unknown>).__WOT_OBSERVATORY__ = {
    getState: () => stateManager.getState(),
    getDiagnostics: () => director.getDiagnostics(),
    getJournalCount: () => journal.getAll().length,
  };

  window.addEventListener('beforeunload', () => {
    unsubAudio();
    ui.dispose();
    director.dispose();
    audio.dispose();
  });
}

bootstrap();

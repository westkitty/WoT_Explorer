import * as THREE from 'three';
import { ObservatoryState, WorldStateManager } from '../state/WorldStateManager';
import { ObservatoryViewMode } from '../types/domain';
import { CameraController } from './CameraController';
import { RendererManager, RenderDiagnostics } from './RendererManager';
import { ArtifactScene } from './scenes/ArtifactScene';
import { AtlasScene } from './scenes/AtlasScene';
import { CosmologyScene } from './scenes/CosmologyScene';
import { MetaphysicalScene } from './scenes/MetaphysicalScene';
import { ObservatoryScene, RaycastHit } from './scenes/ObservatoryScene';
import { OnePowerScene } from './scenes/OnePowerScene';
import { PalimpsestScene } from './scenes/PalimpsestScene';

export class SceneDirector {
  private threeScene = new THREE.Scene();
  private rendererManager: RendererManager;
  private cameraController: CameraController;
  private stateManager: WorldStateManager;
  private activeScene: ObservatoryScene | null = null;
  private currentSceneKey = '';
  private rafId: number | null = null;
  private lastTime = performance.now();
  private elapsed = 0;
  private unsubscribe: () => void;

  constructor(container: HTMLElement, stateManager: WorldStateManager) {
    this.stateManager = stateManager;
    this.rendererManager = new RendererManager(container);
    this.cameraController = new CameraController(
      this.rendererManager.renderer.domElement,
      container.clientWidth / Math.max(1, container.clientHeight)
    );

    this.unsubscribe = this.stateManager.subscribe((state) => this.onStateChange(state));
    this.onStateChange(this.stateManager.getState());
    this.startLoop();
  }

  private resolveSceneKey(mode: ObservatoryViewMode): string {
    switch (mode) {
      case 'cosmology':
      case 'turnings':
      case 'chronology':
        return 'cosmology';
      case 'atlas':
      case 'alternate':
        return 'atlas';
      case 'palimpsest':
      case 'speculative':
        return 'palimpsest';
      case 'one-power':
        return 'one-power';
      case 'metaphysical':
        return 'metaphysical';
      case 'artifact':
        return 'artifact';
      default:
        return 'cosmology';
    }
  }

  private createSceneByKey(key: string): ObservatoryScene {
    switch (key) {
      case 'atlas':
        return new AtlasScene();
      case 'palimpsest':
        return new PalimpsestScene();
      case 'one-power':
        return new OnePowerScene();
      case 'metaphysical':
        return new MetaphysicalScene();
      case 'artifact':
        return new ArtifactScene();
      default:
        return new CosmologyScene();
    }
  }

  private onStateChange(state: Readonly<ObservatoryState>): void {
    this.rendererManager.applyQuality(state.quality);
    this.cameraController.setReducedMotion(state.reducedMotion || state.migraineMode);

    const key = this.resolveSceneKey(state.viewMode);
    if (key !== this.currentSceneKey) {
      if (this.activeScene) {
        this.activeScene.dispose(this.threeScene);
      }
      this.currentSceneKey = key;
      this.activeScene = this.createSceneByKey(key);
      const camCfg = this.activeScene.mount(this.threeScene, state);
      this.cameraController.setDistanceBounds(camCfg.minDistance, camCfg.maxDistance);
      this.cameraController.focusOn(camCfg.cameraPos, camCfg.cameraTarget);
    } else if (this.activeScene) {
      this.activeScene.applyState(this.threeScene, state);
    }
  }

  public raycastAt(clientX: number, clientY: number): RaycastHit | null {
    if (!this.activeScene) return null;
    const rect = this.rendererManager.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
    );
    return this.activeScene.raycast(ndc, this.cameraController.camera);
  }

  public orbitCamera(dTheta: number, dPhi: number, dRadius = 0): void {
    this.cameraController.orbitBy(dTheta, dPhi, dRadius);
  }

  public getDiagnostics(): RenderDiagnostics {
    return this.rendererManager.getDiagnostics();
  }

  private startLoop(): void {
    const tick = (now: number) => {
      const rawMs = now - this.lastTime;
      const dt = Math.min(0.05, Math.max(0.001, rawMs / 1000));
      this.lastTime = now;
      this.elapsed += dt;

      const { width, height } = this.rendererManager.resize();
      this.cameraController.setAspect(width, height);
      this.cameraController.update(dt);

      const state = this.stateManager.getState();
      if (this.activeScene) {
        this.activeScene.update(dt, this.elapsed, state);
      }

      this.rendererManager.render(this.threeScene, this.cameraController.camera, rawMs);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unsubscribe();
    if (this.activeScene) {
      this.activeScene.dispose(this.threeScene);
      this.activeScene = null;
    }
    this.cameraController.dispose();
    this.rendererManager.dispose();
  }
}

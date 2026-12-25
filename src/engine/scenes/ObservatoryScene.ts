import * as THREE from 'three';
import { ObservatoryState } from '../../state/WorldStateManager';

export interface RaycastHit {
  kind: 'age' | 'location' | 'artifact-hotspot' | 'weave-node';
  id: string;
  label: string;
}

export interface ObservatoryScene {
  readonly id: string;
  mount(scene: THREE.Scene, state: Readonly<ObservatoryState>): {
    cameraPos: readonly [number, number, number];
    cameraTarget: readonly [number, number, number];
    minDistance: number;
    maxDistance: number;
  };
  applyState(scene: THREE.Scene, state: Readonly<ObservatoryState>): void;
  update(dt: number, elapsed: number, state: Readonly<ObservatoryState>): void;
  raycast(ndc: THREE.Vector2, camera: THREE.Camera): RaycastHit | null;
  dispose(scene: THREE.Scene): void;
}

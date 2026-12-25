import * as THREE from 'three';
import { ARTIFACTS } from '../../data/artifacts';
import { ObservatoryState } from '../../state/WorldStateManager';
import { disposeObject3D } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

export class ArtifactScene implements ObservatoryScene {
  public readonly id = 'artifact';
  private root = new THREE.Group();
  private modelGroup = new THREE.Group();
  private hotspotMeshes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private lastArtifactId = '';

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    scene.background = new THREE.Color('#0c0d11');
    scene.fog = new THREE.FogExp2('#0c0d11', 0.02);

    const amb = new THREE.AmbientLight('#b5bfd4', 0.85);
    const key = new THREE.DirectionalLight('#fff0d4', 1.8);
    key.position.set(6, 9, 8);
    const rim = new THREE.PointLight('#6495ed', 14, 25);
    rim.position.set(-6, 3, -5);
    this.root.add(amb, key, rim, this.modelGroup);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.8, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: '#1d2028', metalness: 0.4, roughness: 0.6 })
    );
    plinth.position.y = -1.6;
    this.root.add(plinth);

    scene.add(this.root);
    this.applyState(scene, state);

    return {
      cameraPos: [0, 1.5, 5.5] as const,
      cameraTarget: [0, 0, 0] as const,
      minDistance: 2.6,
      maxDistance: 11,
    };
  }

  public applyState(_scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    if (this.lastArtifactId === state.selectedArtifactId) return;
    this.lastArtifactId = state.selectedArtifactId;

    disposeObject3D(this.modelGroup);
    this.modelGroup.clear();
    this.hotspotMeshes = [];

    const art = ARTIFACTS.find((a) => a.id === state.selectedArtifactId) ?? ARTIFACTS[0];
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#e8f4ff',
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.8, roughness: 0.25 });
    const cuendillarMat = new THREE.MeshStandardMaterial({ color: '#1e1f24', metalness: 0.5, roughness: 0.2 });

    switch (art.modelType) {
      case 'callandor': {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.04), crystalMat);
        blade.position.y = 0.4;
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.12), crystalMat);
        guard.position.y = -0.65;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 10), crystalMat);
        grip.position.y = -0.95;
        this.modelGroup.add(blade, guard, grip);
        break;
      }
      case 'choedan-kal': {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.5, 14), new THREE.MeshStandardMaterial({ color: '#ece7dc', roughness: 0.4 }));
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 20), new THREE.MeshStandardMaterial({ color: '#fff8e0', emissive: '#ffcf6e', emissiveIntensity: 0.8 }));
        orb.position.set(0, 0.65, 0.25);
        this.modelGroup.add(body, orb);
        break;
      }
      case 'horn-of-valere': {
        const horn = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.14, 14, 36, Math.PI * 1.4), goldMat);
        horn.rotation.z = 0.5;
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 16, 1, true), goldMat);
        bell.position.set(-0.65, -0.35, 0);
        bell.rotation.z = -0.8;
        this.modelGroup.add(horn, bell);
        break;
      }
      case 'seal': {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.16, 32), cuendillarMat);
        disc.rotation.x = Math.PI / 2;
        const whiteHalf = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#f2f0e8', roughness: 0.25 }));
        whiteHalf.rotation.x = Math.PI / 2;
        this.modelGroup.add(disc, whiteHalf);
        break;
      }
      case 'bowl-of-winds': {
        const bowl = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.2, side: THREE.DoubleSide })
        );
        bowl.position.y = 0.2;
        this.modelGroup.add(bowl);
        break;
      }
      case 'adam': {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.08, 12, 32), new THREE.MeshStandardMaterial({ color: '#c4cad4', metalness: 0.85, roughness: 0.2 }));
        collar.rotation.x = Math.PI / 2;
        collar.position.y = 0.35;
        const bracelet = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 10, 24), new THREE.MeshStandardMaterial({ color: '#c4cad4', metalness: 0.85, roughness: 0.2 }));
        bracelet.position.set(0.5, -0.5, 0.3);
        this.modelGroup.add(collar, bracelet);
        break;
      }
      case 'redstone-doorway': {
        const frame = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.75, 0.14, 64, 10, 2, 3),
          new THREE.MeshStandardMaterial({ color: '#8c2d2d', roughness: 0.65 })
        );
        this.modelGroup.add(frame);
        break;
      }
      case 'dream-ring': {
        const ring = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.75, 0.16, 64, 12, 1, 2),
          new THREE.MeshStandardMaterial({ color: '#7a7570', roughness: 0.5 })
        );
        this.modelGroup.add(ring);
        break;
      }
      case 'standing-flow': {
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.85, 0),
          new THREE.MeshStandardMaterial({ color: '#d8e3eb', emissive: '#4594e0', emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.25 })
        );
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 36), goldMat);
        this.modelGroup.add(core, ring);
        break;
      }
    }

    for (const hs of art.hotspots) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#ffcf6e' })
      );
      marker.position.set(hs.position[0], hs.position[1], hs.position[2]);
      marker.userData = { hotspotId: hs.id, label: hs.label };
      this.hotspotMeshes.push(marker);
      this.modelGroup.add(marker);
    }
  }

  public update(dt: number, _elapsed: number, state: Readonly<ObservatoryState>): void {
    if (state.reducedMotion || state.migraineMode) return;
    this.modelGroup.rotation.y += dt * 0.35;
  }

  public raycast(ndc: THREE.Vector2, camera: THREE.Camera): RaycastHit | null {
    this.raycaster.setFromCamera(ndc, camera);
    const hits = this.raycaster.intersectObjects(this.hotspotMeshes, false);
    if (hits.length > 0) {
      const u = hits[0].object.userData;
      return { kind: 'artifact-hotspot', id: String(u.hotspotId), label: String(u.label) };
    }
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.modelGroup.clear();
    this.hotspotMeshes = [];
    this.lastArtifactId = '';
  }
}

import * as THREE from 'three';
import { ObservatoryState } from '../../state/WorldStateManager';
import { disposeObject3D } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

export class OnePowerScene implements ObservatoryScene {
  public readonly id = 'one-power';
  private root = new THREE.Group();
  private saidinMesh: THREE.Mesh | null = null;
  private taintMesh: THREE.Mesh | null = null;
  private saidarMesh: THREE.Mesh | null = null;
  private powerNodes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    scene.background = new THREE.Color('#090b12');
    scene.fog = new THREE.FogExp2('#090b12', 0.014);

    const amb = new THREE.AmbientLight('#9cb4cc', 0.8);
    const key = new THREE.DirectionalLight('#ffe6ba', 1.6);
    key.position.set(10, 14, 12);
    this.root.add(amb, key);

    // Saidin (turbulent amber-gold)
    this.saidinMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.3, 0.32, 96, 14, 3, 4),
      new THREE.MeshStandardMaterial({
        color: '#f5b041',
        emissive: '#8f4d08',
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    this.saidinMesh.position.x = -3.4;
    this.root.add(this.saidinMesh);

    // Taint overlay (oily dark lattice around saidin when not cleansed)
    this.taintMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.45, 0.44, 64, 10, 3, 4),
      new THREE.MeshBasicMaterial({
        color: '#2e1624',
        wireframe: true,
        transparent: true,
        opacity: 0.85,
      })
    );
    this.taintMesh.position.x = -3.4;
    this.root.add(this.taintMesh);

    // Saidar (serene silver-azure)
    this.saidarMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.3, 0.28, 96, 14, 2, 3),
      new THREE.MeshStandardMaterial({
        color: '#7ec8ff',
        emissive: '#1e5d8c',
        emissiveIntensity: 0.6,
        roughness: 0.2,
      })
    );
    this.saidarMesh.position.x = 3.4;
    this.root.add(this.saidarMesh);

    // Central True Source Resonance Ring
    const sourceRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.2, 0.04, 8, 64),
      new THREE.MeshBasicMaterial({ color: '#d4af37', transparent: true, opacity: 0.4 })
    );
    sourceRing.rotation.x = Math.PI / 2;
    sourceRing.position.y = -3.5;
    this.root.add(sourceRing);

    // Five Powers orbital nodes
    const powerSpecs = [
      { id: 'Fire', color: '#ff6b4a' },
      { id: 'Earth', color: '#a87d52' },
      { id: 'Air', color: '#d8ecf8' },
      { id: 'Water', color: '#4594e0' },
      { id: 'Spirit', color: '#d9b5ff' },
    ];
    this.powerNodes = [];
    powerSpecs.forEach((p, idx) => {
      const a = (idx / 5) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 1),
        new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.55 })
      );
      node.position.set(Math.cos(a) * 6.5, -3.5, Math.sin(a) * 4.5);
      node.userData = { power: p.id };
      this.powerNodes.push(node);
      this.root.add(node);
    });

    scene.add(this.root);
    this.applyState(scene, state);

    return {
      cameraPos: [0, 3, 18] as const,
      cameraTarget: [0, -0.5, 0] as const,
      minDistance: 8,
      maxDistance: 36,
    };
  }

  public applyState(_scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    if (this.taintMesh) {
      this.taintMesh.visible = !state.saidinCleansed;
    }
    if (this.saidinMesh) {
      const mat = this.saidinMesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = state.saidinCleansed ? 1.0 : 0.45;
    }
  }

  public update(dt: number, elapsed: number, state: Readonly<ObservatoryState>): void {
    if (state.reducedMotion || state.migraineMode) return;
    if (this.saidinMesh) this.saidinMesh.rotation.y += dt * 0.55;
    if (this.taintMesh && this.taintMesh.visible) {
      this.taintMesh.rotation.y += dt * 0.55;
      this.taintMesh.rotation.x = Math.sin(elapsed * 2) * 0.08;
    }
    if (this.saidarMesh) this.saidarMesh.rotation.y -= dt * 0.35;
    for (const n of this.powerNodes) {
      n.rotation.y += dt * 0.8;
    }
  }

  public raycast(ndc: THREE.Vector2, camera: THREE.Camera): RaycastHit | null {
    this.raycaster.setFromCamera(ndc, camera);
    const hits = this.raycaster.intersectObjects(this.powerNodes, false);
    if (hits.length > 0) {
      const p = String(hits[0].object.userData.power);
      return { kind: 'weave-node', id: p, label: `Power of ${p}` };
    }
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.powerNodes = [];
    this.saidinMesh = null;
    this.taintMesh = null;
    this.saidarMesh = null;
  }
}

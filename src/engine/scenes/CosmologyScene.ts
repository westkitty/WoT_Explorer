import * as THREE from 'three';
import { SEVEN_AGES } from '../../data/ages';
import { ObservatoryState } from '../../state/WorldStateManager';
import { disposeObject3D, seededRandom } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

export class CosmologyScene implements ObservatoryScene {
  public readonly id = 'cosmology';
  private root = new THREE.Group();
  private wheelGroup = new THREE.Group();
  private turningRings = new THREE.Group();
  private patternWeb = new THREE.Group();
  private ageNodes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private starField: THREE.Points | null = null;

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    scene.background = new THREE.Color('#07090f');
    scene.fog = new THREE.FogExp2('#07090f', 0.012);

    const amb = new THREE.AmbientLight('#8da2c4', 0.75);
    const key = new THREE.DirectionalLight('#ffe4b0', 1.7);
    key.position.set(16, 22, 18);
    const rim = new THREE.PointLight('#6495ed', 22, 60);
    rim.position.set(-14, -8, -10);
    this.root.add(amb, key, rim);

    // Great Wheel outer & inner rims
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 0.78,
      roughness: 0.28,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: '#e6dcc5',
      metalness: 0.2,
      roughness: 0.5,
    });

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.24, 16, 72), goldMat);
    const astrolabeRing = new THREE.Mesh(
      new THREE.TorusGeometry(9.2, 0.06, 8, 96),
      new THREE.MeshStandardMaterial({ color: '#8f773d', metalness: 0.8, roughness: 0.35 })
    );
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.16, 12, 48), goldMat);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 24), ivoryMat);
    const hubHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.04, 8, 48),
      new THREE.MeshBasicMaterial({ color: '#f5d78e', transparent: true, opacity: 0.55 })
    );
    this.wheelGroup.add(outerRim, astrolabeRing, innerRim, hub, hubHalo);

    // 7 Spokes & 7 Age Nodes
    this.ageNodes = [];
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 8.3, 10), goldMat);
      spoke.position.set(Math.cos(angle) * 4.25, Math.sin(angle) * 4.25, 0);
      spoke.rotation.z = angle - Math.PI / 2;
      this.wheelGroup.add(spoke);

      const age = SEVEN_AGES[i];
      const isDocumented = age.classification === 'A' || age.classification === 'B';
      const nodeMat = new THREE.MeshStandardMaterial({
        color: isDocumented ? '#f2c96d' : '#7b68ee',
        emissive: isDocumented ? '#8a5a10' : '#352a75',
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.3,
      });
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), nodeMat);
      node.position.set(Math.cos(angle) * 8.5, Math.sin(angle) * 8.5, 0);
      node.userData = { ageIndex: age.index, label: age.canonicalLabel };
      this.ageNodes.push(node);
      this.wheelGroup.add(node);
    }

    // Tilt Wheel slightly for monumental observatory perspective
    this.wheelGroup.rotation.x = -0.35;
    this.root.add(this.wheelGroup);

    // Repeating Turnings — receding concentric rings representing endless Turnings
    const ringCount = state.viewMode === 'turnings' ? 7 : 4;
    for (let t = 1; t <= ringCount; t++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: t % 2 === 0 ? '#5c7fa3' : '#b89448',
        transparent: true,
        opacity: Math.max(0.1, 0.38 - t * 0.05),
        wireframe: true,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(9.6 + t * 2.2, 0.05, 8, 64), ringMat);
      ring.position.z = -t * 3.8;
      ring.rotation.x = -0.35;
      this.turningRings.add(ring);
    }
    this.root.add(this.turningRings);

    // Woven Pattern filaments
    const rng = seededRandom(108);
    for (let i = 0; i < 18; i++) {
      const pts: THREE.Vector3[] = [];
      const yOff = (i - 9) * 0.65;
      for (let s = 0; s <= 24; s++) {
        const x = -14 + (s / 24) * 28;
        const z = -4 + Math.sin(s * 0.55 + i) * 1.4;
        const y = yOff + Math.cos(s * 0.4 + i * 0.7) * 0.45;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 32, 0.028, 5, false);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? '#e8c77b' : i % 3 === 1 ? '#79b8ff' : '#a896d4',
        transparent: true,
        opacity: 0.35,
      });
      this.patternWeb.add(new THREE.Mesh(geo, mat));
    }
    this.root.add(this.patternWeb);

    // Starfield
    const starCount = state.quality === 'low' ? 300 : 750;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (rng() - 0.5) * 120;
      starPos[i * 3 + 1] = (rng() - 0.5) * 90;
      starPos[i * 3 + 2] = -20 - rng() * 60;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: '#d8e4ff', size: 0.16, transparent: true, opacity: 0.7 })
    );
    this.root.add(this.starField);

    scene.add(this.root);
    this.applyState(scene, state);

    return {
      cameraPos: [0, 7, 25] as const,
      cameraTarget: [0, 0, -1] as const,
      minDistance: 10,
      maxDistance: 55,
    };
  }

  public applyState(_scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    for (const node of this.ageNodes) {
      const idx = node.userData.ageIndex as number;
      const isSelected = idx === state.ageIndex;
      node.scale.setScalar(isSelected ? 1.45 : 1.0);
      const mat = node.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isSelected ? 1.45 : 0.55;
    }

    // Highlight Pattern threads when Follow a Thread depth > 0
    const children = this.patternWeb.children as THREE.Mesh[];
    children.forEach((mesh, i) => {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (state.followThreadDepth > 0) {
        const active = i % 4 <= state.followThreadDepth;
        mat.opacity = active ? 0.85 : 0.12;
      } else {
        mat.opacity = 0.35;
      }
    });
  }

  public update(dt: number, elapsed: number, state: Readonly<ObservatoryState>): void {
    if (state.reducedMotion || state.migraineMode) return;
    this.wheelGroup.rotation.z += dt * 0.055;
    this.turningRings.rotation.z -= dt * 0.02;
    this.patternWeb.position.y = Math.sin(elapsed * 0.4) * 0.2;
    for (const node of this.ageNodes) {
      node.rotation.y += dt * 0.7;
    }
  }

  public raycast(ndc: THREE.Vector2, camera: THREE.Camera): RaycastHit | null {
    this.raycaster.setFromCamera(ndc, camera);
    const hits = this.raycaster.intersectObjects(this.ageNodes, false);
    if (hits.length > 0) {
      const u = hits[0].object.userData;
      return { kind: 'age', id: String(u.ageIndex), label: String(u.label) };
    }
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.wheelGroup.clear();
    this.turningRings.clear();
    this.patternWeb.clear();
    this.ageNodes = [];
    this.starField = null;
  }
}

import * as THREE from 'three';
import { ObservatoryState } from '../../state/WorldStateManager';
import { MetaphysicalRealm } from '../../types/domain';
import { disposeObject3D, seededRandom } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

export class MetaphysicalScene implements ObservatoryScene {
  public readonly id = 'metaphysical';
  private root = new THREE.Group();
  private realmGroup = new THREE.Group();
  private lastRealm: MetaphysicalRealm | null = null;
  private dreamShiftMesh: THREE.Mesh | null = null;

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    this.root.add(new THREE.AmbientLight('#b3c0e0', 0.8));
    const key = new THREE.DirectionalLight('#d8e2ff', 1.3);
    key.position.set(10, 18, 12);
    this.root.add(key, this.realmGroup);
    scene.add(this.root);
    this.applyState(scene, state);

    return {
      cameraPos: [0, 9, 22] as const,
      cameraTarget: [0, 1, 0] as const,
      minDistance: 6,
      maxDistance: 40,
    };
  }

  public applyState(scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    if (this.lastRealm !== state.metaphysicalRealm) {
      this.lastRealm = state.metaphysicalRealm;
      disposeObject3D(this.realmGroup);
      this.realmGroup.clear();
      this.dreamShiftMesh = null;

      if (state.metaphysicalRealm === 'tel-aran-rhiod') {
        scene.background = new THREE.Color('#131324');
        scene.fog = new THREE.FogExp2('#1b1b33', 0.025);
        // Permanent stone plinth + perception-reactive dream structure
        const floor = new THREE.Mesh(
          new THREE.CylinderGeometry(14, 14, 0.4, 32),
          new THREE.MeshStandardMaterial({ color: '#2b2d47', roughness: 0.8 })
        );
        floor.position.y = -0.2;
        this.realmGroup.add(floor);

        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.45, 5, 10),
            new THREE.MeshStandardMaterial({ color: '#9ba6c7', roughness: 0.5 })
          );
          col.position.set(Math.cos(a) * 6, 2.5, Math.sin(a) * 6);
          this.realmGroup.add(col);
        }

        this.dreamShiftMesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.8, 1),
          new THREE.MeshStandardMaterial({
            color: '#c9b8ff',
            emissive: '#4d3a91',
            emissiveIntensity: 0.7,
            wireframe: true,
          })
        );
        this.dreamShiftMesh.position.y = 3;
        this.realmGroup.add(this.dreamShiftMesh);
      } else if (state.metaphysicalRealm === 'the-ways') {
        scene.background = new THREE.Color('#050507');
        scene.fog = new THREE.FogExp2('#050507', 0.032);
        // Floating Ways islands & curving stone bridges in pitch darkness
        const stoneMat = new THREE.MeshStandardMaterial({ color: '#45474f', roughness: 0.9 });
        const islands = [
          [0, 0, 0],
          [7, 1.5, -5],
          [-7, -1.2, -6],
          [0, 2.4, -12],
        ];
        for (const [x, y, z] of islands) {
          const isl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.2, 1.4, 8), stoneMat);
          isl.position.set(x, y, z);
          this.realmGroup.add(isl);
        }
        // Waygate monolith
        const gate = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 3.6, 0.45),
          new THREE.MeshStandardMaterial({ color: '#616670', roughness: 0.75 })
        );
        gate.position.set(0, 2.3, -1.5);
        this.realmGroup.add(gate);

        // Machin Shin shadow particles
        const rng = seededRandom(666);
        const pos = new Float32Array(180 * 3);
        for (let i = 0; i < 180; i++) {
          pos[i * 3] = (rng() - 0.5) * 24;
          pos[i * 3 + 1] = (rng() - 0.5) * 10;
          pos[i * 3 + 2] = -rng() * 18;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        this.realmGroup.add(
          new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#69527a', size: 0.25, transparent: true, opacity: 0.6 }))
        );
      } else {
        // Portal Stones
        scene.background = new THREE.Color('#121a21');
        scene.fog = new THREE.FogExp2('#121a21', 0.016);
        const stone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 1.2, 7.5, 10),
          new THREE.MeshStandardMaterial({ color: '#8f969c', roughness: 0.7 })
        );
        stone.position.y = 3.75;
        this.realmGroup.add(stone);

        // Shimmering alternate-world mirror planes ("Flicker")
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const mirror = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 4.4),
            new THREE.MeshBasicMaterial({
              color: i % 2 === 0 ? '#6eb8e6' : '#c98bdb',
              transparent: true,
              opacity: 0.28,
              side: THREE.DoubleSide,
            })
          );
          mirror.position.set(Math.cos(a) * 5.2, 2.5, Math.sin(a) * 5.2);
          mirror.lookAt(0, 2.5, 0);
          this.realmGroup.add(mirror);
        }
      }
    }

    // Update Tel'aran'rhiod perception shift
    if (this.dreamShiftMesh) {
      const s = 0.75 + state.dreamPerceptionShift * 1.1;
      this.dreamShiftMesh.scale.setScalar(s);
    }
  }

  public update(dt: number, elapsed: number, state: Readonly<ObservatoryState>): void {
    if (state.reducedMotion || state.migraineMode) return;
    if (this.dreamShiftMesh) {
      this.dreamShiftMesh.rotation.y += dt * 0.6;
      this.dreamShiftMesh.position.y = 3 + Math.sin(elapsed * 1.2) * 0.3;
    }
  }

  public raycast(): RaycastHit | null {
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.realmGroup.clear();
    this.lastRealm = null;
    this.dreamShiftMesh = null;
  }
}

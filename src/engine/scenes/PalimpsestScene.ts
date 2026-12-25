import * as THREE from 'three';
import { PALIMPSEST_SITES } from '../../data/palimpsests';
import { SPECULATIVE_SCENARIOS } from '../../data/speculative';
import { ObservatoryState } from '../../state/WorldStateManager';
import { ArchitecturalFamily } from '../../types/domain';
import { LivingWorldSystem } from '../LivingWorldSystem';
import { createProceduralStoneTexture, disposeObject3D, seededRandom } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

export class PalimpsestScene implements ObservatoryScene {
  public readonly id = 'palimpsest';
  private root = new THREE.Group();
  private envGroup = new THREE.Group();
  private livingWorld = new LivingWorldSystem();
  private ambientLight = new THREE.HemisphereLight('#cfe2ff', '#453e32', 0.85);
  private sunLight = new THREE.DirectionalLight('#fff2d6', 1.4);
  private animatedMeshes: THREE.Object3D[] = [];
  private lastKey = '';

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    this.sunLight.position.set(16, 24, 14);
    this.sunLight.castShadow = state.quality !== 'low';
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.root.add(this.ambientLight, this.sunLight, this.envGroup, this.livingWorld.group);
    scene.add(this.root);
    this.applyState(scene, state);

    const site = PALIMPSEST_SITES.find((s) => s.id === state.palimpsestSiteId) ?? PALIMPSEST_SITES[0];
    return {
      cameraPos: site.cameraAnchor,
      cameraTarget: site.cameraTarget,
      minDistance: 6,
      maxDistance: 48,
    };
  }

  public applyState(scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    const isSpeculative = state.viewMode === 'speculative';
    const key = isSpeculative
      ? `spec:${state.selectedSpeculativeId}:${state.quality}`
      : `pal:${state.palimpsestSiteId}:${state.palimpsestEraIndex}:${state.quality}`;

    if (key === this.lastKey) return;
    this.lastKey = key;

    disposeObject3D(this.envGroup);
    this.envGroup.clear();
    this.animatedMeshes = [];

    if (isSpeculative) {
      const spec =
        SPECULATIVE_SCENARIOS.find((s) => s.id === state.selectedSpeculativeId) ??
        SPECULATIVE_SCENARIOS[0];
      scene.background = new THREE.Color(spec.skyTop);
      scene.fog = new THREE.FogExp2(spec.skyHorizon, 0.014);
      this.ambientLight.intensity = 0.75;
      this.sunLight.intensity = 1.25;
      this.buildArchitecture(spec.architecturalFamily, spec.accentColor);
      this.livingWorld.build({
        seed: 707,
        density: spec.id === 'age-silence' ? 0.15 : 0.6,
        mode: spec.id === 'age-silence' ? 'sparse' : 'academic',
        quality: state.quality,
        hasTrees: spec.id !== 'age-machines',
        hasHoverCraft: spec.id === 'age-machines',
        particleColor: spec.accentColor,
      });
      return;
    }

    const site = PALIMPSEST_SITES.find((s) => s.id === state.palimpsestSiteId) ?? PALIMPSEST_SITES[0];
    const eraState = site.states[state.palimpsestEraIndex] ?? site.states[0];

    scene.background = new THREE.Color(eraState.skyTop);
    scene.fog = new THREE.FogExp2(eraState.fogColor, eraState.fogDensity);
    this.ambientLight.intensity = eraState.ambientIntensity;
    this.sunLight.color.set(eraState.sunColor);
    this.sunLight.intensity = eraState.sunIntensity;

    this.buildArchitecture(eraState.architecturalFamily, eraState.sunColor);
    this.livingWorld.build({
      seed: site.id.length * 100 + state.palimpsestEraIndex,
      density: eraState.inhabitantDensity,
      mode: eraState.inhabitantMode,
      quality: state.quality,
      hasTrees:
        eraState.architecturalFamily === 'age-of-legends' ||
        eraState.architecturalFamily === 'two-rivers-village' ||
        eraState.architecturalFamily === 'world-worth-saving' ||
        eraState.architecturalFamily === 'fourth-age-dawn',
      hasHoverCraft: eraState.architecturalFamily === 'age-of-legends',
      particleColor:
        eraState.architecturalFamily === 'the-bore' || eraState.architecturalFamily === 'shayol-ghul'
          ? '#ff6a4d'
          : eraState.architecturalFamily === 'rhuidean-plaza'
            ? '#e8dcc0'
            : undefined,
    });
  }

  private buildArchitecture(family: ArchitecturalFamily, accentHex: string): void {
    const stoneTex = createProceduralStoneTexture('#b5aa98', '#8c8170');
    const groundMat = new THREE.MeshStandardMaterial({
      color:
        family === 'breaking-wasteland' || family === 'shayol-ghul'
          ? '#3b2c25'
          : family === 'blight-ruins'
            ? '#2d2429'
            : family === 'rhuidean-plaza'
              ? '#c7b089'
              : family === 'two-rivers-village' || family === 'world-worth-saving'
                ? '#4b6b45'
                : '#687066',
      roughness: 0.92,
    });
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 0.8, 36), groundMat);
    ground.position.y = -0.4;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    const rng = seededRandom(family.length * 31);

    if (family === 'age-of-legends' || family === 'the-bore') {
      const marbleMat = new THREE.MeshStandardMaterial({
        color: '#ebe3d3',
        map: stoneTex,
        roughness: 0.35,
        metalness: 0.12,
      });
      // Collam Daan terraced plinth
      const base = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9, 1.2, 24), marbleMat);
      base.position.y = 0.6;
      this.envGroup.add(base);

      // Ring of elegant luminous spires
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const h = 5 + (i % 2) * 2.5;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, h, 12), marbleMat);
        spire.position.set(Math.cos(a) * 5.2, h / 2 + 0.8, Math.sin(a) * 5.2);
        spire.castShadow = true;
        this.envGroup.add(spire);
      }

      // The Sharom (intact or fractured during the Bore)
      const sharomMat = new THREE.MeshStandardMaterial({
        color: family === 'the-bore' ? '#3d2833' : '#f7f4eb',
        emissive: family === 'the-bore' ? '#b8292f' : '#7ec8ff',
        emissiveIntensity: family === 'the-bore' ? 1.1 : 0.35,
        roughness: 0.25,
      });
      const sharom = new THREE.Mesh(
        family === 'the-bore' ? new THREE.IcosahedronGeometry(2.6, 1) : new THREE.SphereGeometry(2.6, 28, 28),
        sharomMat
      );
      sharom.position.set(0, 9.2, 0);
      this.animatedMeshes.push(sharom);
      this.envGroup.add(sharom);
    } else if (family === 'manetheren-citadel' || family === 'malkier-towers' || family === 'tar-valon-tower') {
      const towerMat = new THREE.MeshStandardMaterial({
        color: family === 'tar-valon-tower' ? '#f2efe6' : '#a89f91',
        map: stoneTex,
        roughness: 0.6,
      });
      const towerCount = family === 'malkier-towers' ? 7 : family === 'tar-valon-tower' ? 1 : 4;
      for (let i = 0; i < towerCount; i++) {
        const a = (i / Math.max(1, towerCount)) * Math.PI * 2;
        const r = towerCount === 1 ? 0 : 4.2;
        const h = towerCount === 1 ? 13 : 6 + (i % 3) * 1.5;
        const rad = towerCount === 1 ? 1.6 : 0.75;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.72, rad, h, 14), towerMat);
        t.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
        t.castShadow = true;
        this.envGroup.add(t);
      }
      if (family === 'tar-valon-tower') {
        // River Erinin ring around island
        const river = new THREE.Mesh(
          new THREE.RingGeometry(9, 17, 36),
          new THREE.MeshStandardMaterial({ color: '#2b5d7a', roughness: 0.25, metalness: 0.3 })
        );
        river.rotation.x = -Math.PI / 2;
        river.position.y = 0.04;
        this.envGroup.add(river);
      }
    } else if (family === 'two-rivers-village' || family === 'world-worth-saving') {
      // Buried ancient marble foundation stones visible beneath cottages
      const ruinMat = new THREE.MeshStandardMaterial({ color: '#8f877b', roughness: 0.9 });
      for (let i = 0; i < 5; i++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 1.4), ruinMat);
        slab.position.set(-4 + i * 2.2, 0.12, -3 + (i % 2) * 5);
        slab.rotation.y = 0.3 * i;
        this.envGroup.add(slab);
      }
      // Thatched cottages
      const wallMat = new THREE.MeshStandardMaterial({ color: '#d8cbb8', roughness: 0.85 });
      const thatchMat = new THREE.MeshStandardMaterial({ color: '#8a6f47', roughness: 0.95 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = 4.5 + (i % 2) * 2.5;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const walls = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.4), wallMat);
        walls.position.set(x, 0.6, z);
        walls.rotation.y = -a;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.0, 4), thatchMat);
        roof.position.set(x, 1.7, z);
        roof.rotation.y = -a + Math.PI / 4;
        this.envGroup.add(walls, roof);
      }
    } else if (family === 'rhuidean-plaza') {
      // Glass Columns + Avendesora
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#c9e6ff',
        roughness: 0.12,
        metalness: 0.1,
        transparent: true,
        opacity: 0.78,
      });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = 4.2 + (i % 2) * 1.8;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.5 + (i % 3), 8), glassMat);
        col.position.set(Math.cos(a) * r, 2.2, Math.sin(a) * r);
        this.envGroup.add(col);
      }
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.75, 4, 10),
        new THREE.MeshStandardMaterial({ color: '#6b533b' })
      );
      trunk.position.y = 2;
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(2.6, 1),
        new THREE.MeshStandardMaterial({ color: '#4c8f52', roughness: 0.8 })
      );
      canopy.position.y = 4.8;
      this.envGroup.add(trunk, canopy);
    } else if (family === 'dragonmount-spire' || family === 'shayol-ghul' || family === 'fourth-age-dawn') {
      const peakMat = new THREE.MeshStandardMaterial({
        color: family === 'shayol-ghul' ? '#241a21' : '#574f4c',
        roughness: 0.9,
      });
      const peak = new THREE.Mesh(new THREE.ConeGeometry(8.5, 14, 9), peakMat);
      peak.position.y = 6.5;
      this.envGroup.add(peak);

      if (family === 'shayol-ghul') {
        const vortex = new THREE.Mesh(
          new THREE.TorusKnotGeometry(2.2, 0.18, 64, 12),
          new THREE.MeshBasicMaterial({ color: '#e8c468', wireframe: true })
        );
        vortex.position.set(0, 14.5, 0);
        this.animatedMeshes.push(vortex);
        this.envGroup.add(vortex);
      }
    } else if (
      family === 'war-of-power' ||
      family === 'breaking-wasteland' ||
      family === 'blight-ruins'
    ) {
      const ruinMat = new THREE.MeshStandardMaterial({
        color: family === 'blight-ruins' ? '#3d2a35' : '#695b50',
        roughness: 0.95,
      });
      for (let i = 0; i < 11; i++) {
        const h = 1.2 + rng() * 4.5;
        const broken = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.1), ruinMat);
        broken.position.set((rng() - 0.5) * 14, h / 2 - 0.2, (rng() - 0.5) * 14);
        broken.rotation.set((rng() - 0.5) * 0.35, rng() * Math.PI, (rng() - 0.5) * 0.35);
        this.envGroup.add(broken);
      }
    } else {
      // Speculative Ages distinct geometric monuments
      const specMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        metalness: 0.45,
        roughness: 0.35,
      });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const mono = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.5 - i * 0.4, 1.1), specMat);
        mono.position.set(Math.cos(a) * 5, 3, Math.sin(a) * 5);
        mono.rotation.y = a;
        this.envGroup.add(mono);
      }
      const centerOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.6, 0),
        new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: accentHex, emissiveIntensity: 0.7 })
      );
      centerOrb.position.y = 4.2;
      this.animatedMeshes.push(centerOrb);
      this.envGroup.add(centerOrb);
    }
  }

  public update(dt: number, elapsed: number, state: Readonly<ObservatoryState>): void {
    this.livingWorld.update(dt, elapsed, state.reducedMotion || state.migraineMode);
    if (state.reducedMotion || state.migraineMode) return;
    for (const m of this.animatedMeshes) {
      m.rotation.y += dt * 0.45;
      m.position.y += Math.sin(elapsed * 1.4) * 0.004;
    }
  }

  public raycast(): RaycastHit | null {
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    this.livingWorld.dispose();
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.envGroup.clear();
    this.animatedMeshes = [];
    this.lastKey = '';
  }
}

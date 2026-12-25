import * as THREE from 'three';
import { PALIMPSEST_SITES } from '../../data/palimpsests';
import { SPECULATIVE_SCENARIOS } from '../../data/speculative';
import { ObservatoryState } from '../../state/WorldStateManager';
import { ArchitecturalFamily } from '../../types/domain';
import { LivingWorldSystem } from '../LivingWorldSystem';
import {
  createProceduralStoneTexture,
  createSkyDome,
  createTerrainGround,
  disposeObject3D,
  seededRandom,
} from '../utils/disposal';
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
      scene.fog = new THREE.FogExp2(spec.skyHorizon, 0.013);
      this.ambientLight.intensity = 0.78;
      this.sunLight.intensity = 1.3;
      this.envGroup.add(createSkyDome(spec.skyTop, spec.skyHorizon));
      this.buildArchitecture(spec.architecturalFamily, spec.accentColor, spec.skyHorizon);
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

    this.envGroup.add(createSkyDome(eraState.skyTop, eraState.skyHorizon));
    this.buildArchitecture(eraState.architecturalFamily, eraState.sunColor, eraState.fogColor);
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

  private buildArchitecture(family: ArchitecturalFamily, accentHex: string, _horizonHex?: string): void {
    const stoneTex = createProceduralStoneTexture('#b5aa98', '#8c8170');
    const groundHex =
      family === 'breaking-wasteland' || family === 'shayol-ghul'
        ? '#3b2c25'
        : family === 'blight-ruins'
          ? '#2d2429'
          : family === 'rhuidean-plaza'
            ? '#c7b089'
            : family === 'two-rivers-village' || family === 'world-worth-saving'
              ? '#486b42'
              : '#596357';
    this.envGroup.add(createTerrainGround(30, groundHex, family.length * 31));

    const rng = seededRandom(family.length * 31);

    if (family === 'age-of-legends' || family === 'the-bore') {
      const marbleMat = new THREE.MeshStandardMaterial({
        color: '#ebe3d3',
        map: stoneTex,
        roughness: 0.35,
        metalness: 0.12,
      });
      const silverDomeMat = new THREE.MeshStandardMaterial({
        color: '#d4dce6',
        metalness: 0.65,
        roughness: 0.22,
      });
      const blueDomeMat = new THREE.MeshStandardMaterial({
        color: '#2d6ea3',
        metalness: 0.45,
        roughness: 0.28,
      });

      // Collam Daan terraced plinth + inlaid golden resonance ring
      const base = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 9.6, 1.2, 32), marbleMat);
      base.position.y = 0.6;
      const goldInlay = new THREE.Mesh(
        new THREE.TorusGeometry(6.8, 0.08, 8, 48),
        new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.8, roughness: 0.25 })
      );
      goldInlay.rotation.x = Math.PI / 2;
      goldInlay.position.y = 1.22;
      this.envGroup.add(base, goldInlay);

      // Sweeping silver and blue domes of the Collam Daan in V'saine + luminous street pylons
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const h = 4.8 + (i % 2) * 2.2;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.88, h, 14), marbleMat);
        spire.position.set(Math.cos(a) * 5.2, h / 2 + 0.8, Math.sin(a) * 5.2);
        spire.castShadow = true;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          i % 2 === 0 ? silverDomeMat : blueDomeMat
        );
        dome.position.set(Math.cos(a) * 5.2, h + 0.75, Math.sin(a) * 5.2);
        const pylon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8),
          new THREE.MeshStandardMaterial({ color: '#e6f2ff', emissive: '#7bc6ff', emissiveIntensity: 0.8 })
        );
        pylon.position.set(Math.cos(a + 0.5) * 10.5, 1.1, Math.sin(a + 0.5) * 10.5);
        this.envGroup.add(spire, dome, pylon);
      }

      // The Sharom: 1,000-ft floating white metallic sphere (cracking in obsidian flame during the Bore)
      const sharomMat = new THREE.MeshStandardMaterial({
        color: family === 'the-bore' ? '#241821' : '#f7f6f0',
        emissive: family === 'the-bore' ? '#d4332a' : '#7ec8ff',
        emissiveIntensity: family === 'the-bore' ? 1.25 : 0.3,
        metalness: 0.58,
        roughness: 0.2,
      });
      const sharom = new THREE.Mesh(
        family === 'the-bore' ? new THREE.IcosahedronGeometry(2.7, 1) : new THREE.SphereGeometry(2.7, 32, 32),
        sharomMat
      );
      sharom.position.set(0, 9.6, 0);
      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.06, 8, 48),
        new THREE.MeshBasicMaterial({
          color: family === 'the-bore' ? '#ff4a3d' : '#a8dcff',
          transparent: true,
          opacity: 0.65,
        })
      );
      haloRing.rotation.x = Math.PI / 2.2;
      haloRing.position.set(0, 9.6, 0);
      this.animatedMeshes.push(sharom, haloRing);
      this.envGroup.add(sharom, haloRing);
    } else if (family === 'manetheren-citadel' || family === 'malkier-towers' || family === 'tar-valon-tower') {
      const towerMat = new THREE.MeshStandardMaterial({
        color: family === 'tar-valon-tower' ? '#f4f1ea' : '#a89f91',
        map: stoneTex,
        roughness: 0.55,
      });
      const towerCount = family === 'malkier-towers' ? 7 : family === 'tar-valon-tower' ? 1 : 4;
      for (let i = 0; i < towerCount; i++) {
        const a = (i / Math.max(1, towerCount)) * Math.PI * 2;
        const r = towerCount === 1 ? 0 : 4.4;
        const h = towerCount === 1 ? 13.5 : 6 + (i % 3) * 1.6;
        const rad = towerCount === 1 ? 1.65 : 0.78;
        const t = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.7, rad, h, 16), towerMat);
        t.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
        t.castShadow = true;
        this.envGroup.add(t);
      }

      if (family === 'tar-valon-tower') {
        // Golden Amyrlin pinnacle crown on White Tower
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(0.95, 2.2, 16),
          new THREE.MeshStandardMaterial({ color: '#e6c15a', metalness: 0.75, roughness: 0.25 })
        );
        crown.position.set(0, 14.4, 0);
        this.envGroup.add(crown);
        // Teardrop island + Alindrelle & Osendrelle Erinin river channels + 6 Ogier bridges + distant Dragonmount
        const river = new THREE.Mesh(
          new THREE.RingGeometry(8.2, 16.5, 48),
          new THREE.MeshStandardMaterial({ color: '#245878', roughness: 0.18, metalness: 0.35 })
        );
        river.rotation.x = -Math.PI / 2;
        river.position.y = 0.06;
        this.envGroup.add(river);
        for (let b = 0; b < 6; b++) {
          const ba = (b / 6) * Math.PI * 2;
          const bridge = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.38, 0.75), towerMat);
          bridge.position.set(Math.cos(ba) * 12.2, 0.34, Math.sin(ba) * 12.2);
          bridge.rotation.y = -ba;
          this.envGroup.add(bridge);
        }
        const dragonmount = new THREE.Mesh(
          new THREE.ConeGeometry(5.5, 11.5, 9),
          new THREE.MeshStandardMaterial({ color: '#47454a', roughness: 0.92 })
        );
        dragonmount.position.set(-17, 5.2, -15);
        this.envGroup.add(dragonmount);
      }

      if (family === 'manetheren-citadel') {
        // Mountains of Mist backdrop + Taren/White river framing
        const mistRidge = new THREE.Mesh(
          new THREE.ConeGeometry(6.5, 8.5, 6),
          new THREE.MeshStandardMaterial({ color: '#616973', roughness: 0.9 })
        );
        mistRidge.position.set(-15, 4, -12);
        const river = new THREE.Mesh(
          new THREE.BoxGeometry(36, 0.08, 2.2),
          new THREE.MeshStandardMaterial({ color: '#336b8c', roughness: 0.25 })
        );
        river.position.set(0, 0.02, 9.5);
        this.envGroup.add(mistRidge, river);
      }

      if (family === 'malkier-towers') {
        // Mountains of Dhoom northern wall + clear Lakes of Malkier
        const dhoom = new THREE.Mesh(
          new THREE.ConeGeometry(8, 9.5, 7),
          new THREE.MeshStandardMaterial({ color: '#3b3740', roughness: 0.92 })
        );
        dhoom.position.set(0, 4.5, -17);
        const lake = new THREE.Mesh(
          new THREE.RingGeometry(6.5, 12.5, 32),
          new THREE.MeshStandardMaterial({ color: '#2b688f', roughness: 0.2 })
        );
        lake.rotation.x = -Math.PI / 2;
        lake.position.y = 0.03;
        this.envGroup.add(dhoom, lake);
      }
    } else if (family === 'two-rivers-village' || family === 'world-worth-saving') {
      // Mountains of Mist backdrop + White/Taren river edge + buried Manetheren marble foundations
      const mistRidge = new THREE.Mesh(
        new THREE.ConeGeometry(6.5, 8.5, 6),
        new THREE.MeshStandardMaterial({ color: '#657078', roughness: 0.9 })
      );
      mistRidge.position.set(-15, 4, -12);
      const river = new THREE.Mesh(
        new THREE.BoxGeometry(36, 0.08, 2.0),
        new THREE.MeshStandardMaterial({ color: '#3a7596', roughness: 0.25 })
      );
      river.position.set(0, 0.02, 9.5);
      this.envGroup.add(mistRidge, river);

      const ruinMat = new THREE.MeshStandardMaterial({ color: '#8f877b', roughness: 0.9 });
      for (let i = 0; i < 5; i++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 1.4), ruinMat);
        slab.position.set(-4 + i * 2.2, 0.12, -3 + (i % 2) * 5);
        slab.rotation.y = 0.3 * i;
        this.envGroup.add(slab);
      }
      const wallMat = new THREE.MeshStandardMaterial({ color: '#d8cbb8', roughness: 0.85 });
      const thatchMat = new THREE.MeshStandardMaterial({ color: '#8a6f47', roughness: 0.95 });
      const hearthMat = new THREE.MeshBasicMaterial({ color: '#ffcb70' });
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
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.36), hearthMat);
        win.position.set(x - Math.cos(a) * 0.91, 0.65, z - Math.sin(a) * 0.91);
        win.rotation.y = -a - Math.PI / 2;
        this.envGroup.add(walls, roof, win);
      }
    } else if (family === 'rhuidean-plaza') {
      // Tall slender shimmering glass-walled towers + Glass Columns + Avendesora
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
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2 + 0.25;
        const glassTower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9 + (t % 2) * 2.5, 1.1), glassMat);
        glassTower.position.set(Math.cos(a) * 9.5, 4.5, Math.sin(a) * 9.5);
        this.envGroup.add(glassTower);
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

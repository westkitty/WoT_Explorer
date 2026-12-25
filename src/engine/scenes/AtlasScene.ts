import * as THREE from 'three';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../../data/atlas';
import { ObservatoryState } from '../../state/WorldStateManager';
import { LocationCondition } from '../../types/domain';
import { disposeObject3D } from '../utils/disposal';
import { ObservatoryScene, RaycastHit } from './ObservatoryScene';

const CONDITION_COLORS: Record<LocationCondition, string> = {
  prosperous: '#e6c15a',
  strained: '#e08e45',
  besieged: '#d9483b',
  ruin: '#8c7a6b',
  'buried-memory': '#7e8ba3',
  'blight-consumed': '#6b2d47',
  rebuilt: '#6bc49c',
  uncertain: '#9b7ede',
};

export class AtlasScene implements ObservatoryScene {
  public readonly id = 'atlas';
  private root = new THREE.Group();
  private terrainMesh: THREE.Mesh | null = null;
  private preBreakingHeights: Float32Array = new Float32Array(0);
  private postBreakingHeights: Float32Array = new Float32Array(0);
  private markers: THREE.Mesh[] = [];
  private routesGroup = new THREE.Group();
  private raycaster = new THREE.Raycaster();
  private lastBlend = -1;

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    scene.background = new THREE.Color('#0c141d');
    scene.fog = new THREE.FogExp2('#0c141d', 0.015);

    const amb = new THREE.AmbientLight('#9cb4cc', 0.85);
    const sun = new THREE.DirectionalLight('#fff0d1', 1.45);
    sun.position.set(18, 26, 16);
    this.root.add(amb, sun);

    // Ocean plane
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ color: '#11293d', roughness: 0.45, metalness: 0.25 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.15;
    this.root.add(ocean);

    // Continental Terrain Mesh with Pre-Breaking vs Post-Breaking vertex morphing
    const segs = state.quality === 'low' ? 40 : 72;
    const geo = new THREE.PlaneGeometry(28, 24, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    this.preBreakingHeights = new Float32Array(count);
    this.postBreakingHeights = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const nx = x / 14;
      const nz = z / 12;

      // Pre-Breaking: broader unified continent
      const preDist = Math.hypot(nx * 0.85, nz * 0.9);
      const preLand = Math.max(-0.4, 1.1 - preDist * 1.15 + Math.sin(x * 0.35) * 0.18 + Math.cos(z * 0.4) * 0.15);
      this.preBreakingHeights[i] = preLand;

      // Post-Breaking: Spine of the World ridge, Dragonmount spike, Aryth Ocean west coast, Sea of Storms south
      const spine = Math.exp(-Math.pow((nx - 0.38) * 6, 2)) * 2.1;
      const dragonmount = Math.exp(-Math.pow((nx - 0.09) * 14, 2) - Math.pow((nz + 0.21) * 14, 2)) * 2.4;
      const mistMts = Math.exp(-Math.pow((nx + 0.56) * 6, 2)) * 1.4;
      const blightNorth = Math.exp(-Math.pow((nz + 0.85) * 4.5, 2)) * 0.9;
      const seaStorms = Math.exp(-Math.pow((nx - 0.1) * 3.5, 2) - Math.pow((nz - 0.78) * 3.5, 2)) * -1.1;
      const westCoast = Math.exp(-Math.pow((nx + 0.88) * 4.2, 2)) * -1.05;
      const postLand =
        Math.max(-0.45, 0.75 - Math.hypot(nx * 0.95, nz * 0.95) * 0.95) +
        spine +
        dragonmount +
        mistMts +
        blightNorth +
        seaStorms +
        westCoast +
        Math.sin(x * 0.45) * 0.12 +
        Math.cos(z * 0.45) * 0.1;
      this.postBreakingHeights[i] = postLand;
    }

    const terrainMat = new THREE.MeshStandardMaterial({
      color: '#4c5f47',
      roughness: 0.88,
      metalness: 0.06,
      flatShading: state.quality === 'low',
    });
    this.terrainMesh = new THREE.Mesh(geo, terrainMat);
    this.root.add(this.terrainMesh);

    // Location Beacons
    this.markers = [];
    for (const loc of ATLAS_LOCATIONS) {
      const markerGeo = new THREE.CylinderGeometry(0.18, 0.32, 0.9, 8);
      const markerMat = new THREE.MeshStandardMaterial({
        color: '#d4af37',
        emissive: '#553f10',
        emissiveIntensity: 0.6,
      });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(loc.coords[0] * 12.5, 0.9 + loc.elevation, loc.coords[1] * 10.5);
      marker.userData = { locationId: loc.id, label: loc.name };
      this.markers.push(marker);
      this.root.add(marker);

      // Uncertainty ring for poorly documented regions (Shara, Paaran Disen, Seanchan)
      if (loc.uncertaintyRadius > 0.1) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(loc.uncertaintyRadius * 6, loc.uncertaintyRadius * 6 + 0.12, 32),
          new THREE.MeshBasicMaterial({ color: '#9b7ede', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(marker.position.x, 0.45, marker.position.z);
        this.root.add(ring);
      }
    }

    this.root.add(this.routesGroup);
    scene.add(this.root);
    this.applyState(scene, state);

    return {
      cameraPos: [0, 19, 21] as const,
      cameraTarget: [0, 0, 0] as const,
      minDistance: 8,
      maxDistance: 45,
    };
  }

  public applyState(_scene: THREE.Scene, state: Readonly<ObservatoryState>): void {
    const blend = state.breakingBlend;
    if (this.terrainMesh && Math.abs(blend - this.lastBlend) > 0.001) {
      this.lastBlend = blend;
      const posAttr = this.terrainMesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const h = THREE.MathUtils.lerp(this.preBreakingHeights[i], this.postBreakingHeights[i], blend);
        posAttr.setY(i, h);
      }
      posAttr.needsUpdate = true;
      this.terrainMesh.geometry.computeVertexNormals();

      const mat = this.terrainMesh.material as THREE.MeshStandardMaterial;
      mat.color.lerpColors(new THREE.Color('#5b7352'), new THREE.Color('#6b5f48'), blend * 0.6);
    }

    // Update location marker colors & visibility to strictly match active era
    for (let i = 0; i < ATLAS_LOCATIONS.length; i++) {
      const loc = ATLAS_LOCATIONS[i];
      const marker = this.markers[i];
      const eraState =
        loc.states.find((s) => s.eraId === state.eraId) ??
        loc.states[loc.states.length - 1];

      const mat = marker.material as THREE.MeshStandardMaterial;
      const col = CONDITION_COLORS[eraState.condition] ?? '#d4af37';
      mat.color.set(col);
      mat.emissive.set(col);
      mat.emissiveIntensity = eraState.condition === 'ruin' || eraState.condition === 'buried-memory' ? 0.25 : 0.7;
      marker.scale.setScalar(eraState.condition === 'ruin' ? 0.7 : 1.05);
    }

    // Rebuild era-active routes
    disposeObject3D(this.routesGroup);
    this.routesGroup.clear();
    for (const r of ATLAS_ROUTES) {
      if (!r.eraIds.includes(state.eraId)) continue;
      const from = ATLAS_LOCATIONS.find((l) => l.id === r.fromId);
      const to = ATLAS_LOCATIONS.find((l) => l.id === r.toId);
      if (!from || !to) continue;
      const p1 = new THREE.Vector3(from.coords[0] * 12.5, 1.2 + from.elevation, from.coords[1] * 10.5);
      const p2 = new THREE.Vector3(to.coords[0] * 12.5, 1.2 + to.elevation, to.coords[1] * 10.5);
      const mid = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 2.2, 0));
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.08, 6, false),
        new THREE.MeshBasicMaterial({
          color: r.kind === 'expedition' ? '#ff8b7b' : '#f0cf70',
          transparent: true,
          opacity: 0.8,
        })
      );
      this.routesGroup.add(tube);
    }
  }

  public update(_dt: number, elapsed: number, state: Readonly<ObservatoryState>): void {
    if (state.reducedMotion || state.migraineMode) return;
    for (let i = 0; i < this.markers.length; i++) {
      this.markers[i].rotation.y = elapsed * 0.6 + i;
    }
  }

  public raycast(ndc: THREE.Vector2, camera: THREE.Camera): RaycastHit | null {
    this.raycaster.setFromCamera(ndc, camera);
    const hits = this.raycaster.intersectObjects(this.markers, false);
    if (hits.length > 0) {
      const u = hits[0].object.userData;
      return { kind: 'location', id: String(u.locationId), label: String(u.label) };
    }
    return null;
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.root);
    disposeObject3D(this.root);
    this.root.clear();
    this.routesGroup.clear();
    this.markers = [];
    this.terrainMesh = null;
  }
}

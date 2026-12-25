import * as THREE from 'three';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../../data/atlas';
import {
  BIOME_REGIONS,
  MOUNTAIN_RANGES,
  POLITICAL_TERRITORIES,
  RIVER_SYSTEMS,
} from '../../data/cartography';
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

function distToSegmentSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
}

function minDistToPolyline(nx: number, nz: number, pts: readonly (readonly [number, number])[]): number {
  if (pts.length === 1) {
    return Math.hypot(nx - pts[0][0], nz - pts[0][1]);
  }
  let minSq = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const dSq = distToSegmentSq(nx, nz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (dSq < minSq) minSq = dSq;
  }
  return Math.sqrt(minSq);
}

export class AtlasScene implements ObservatoryScene {
  public readonly id = 'atlas';
  private root = new THREE.Group();
  private terrainMesh: THREE.Mesh | null = null;
  private preBreakingHeights: Float32Array = new Float32Array(0);
  private postBreakingHeights: Float32Array = new Float32Array(0);
  private markers: THREE.Mesh[] = [];
  private riversGroup = new THREE.Group();
  private routesGroup = new THREE.Group();
  private territoriesGroup = new THREE.Group();
  private uncertaintyGroup = new THREE.Group();
  private raycaster = new THREE.Raycaster();
  private lastBlend = -1;
  private lastMountains = true;

  public mount(scene: THREE.Scene, state: Readonly<ObservatoryState>) {
    scene.background = new THREE.Color('#0c141d');
    scene.fog = new THREE.FogExp2('#0c141d', 0.015);

    const amb = new THREE.AmbientLight('#a5bdd4', 0.85);
    const sun = new THREE.DirectionalLight('#fff0d1', 1.45);
    sun.position.set(18, 26, 16);
    this.root.add(amb, sun);

    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ color: '#10283d', roughness: 0.42, metalness: 0.25 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.15;
    this.root.add(ocean);

    const segs = state.quality === 'low' ? 44 : 80;
    const geo = new THREE.PlaneGeometry(28, 24, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    this.preBreakingHeights = new Float32Array(count);
    this.postBreakingHeights = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const baseLandColor = new THREE.Color('#4f6647');
    const peakColor = new THREE.Color('#8e8980');
    const tmpColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const nx = x / 14;
      const nz = z / 12;

      // Pre-Breaking: broader unified continent
      const preDist = Math.hypot(nx * 0.84, nz * 0.88);
      const preLand = Math.max(-0.4, 1.08 - preDist * 1.12 + Math.sin(x * 0.35) * 0.16 + Math.cos(z * 0.4) * 0.14);
      this.preBreakingHeights[i] = preLand;

      // Post-Breaking: derived from shared cartography.ts MOUNTAIN_RANGES & RIVER_SYSTEMS
      let mtnLift = 0;
      for (const m of MOUNTAIN_RANGES) {
        const d = minDistToPolyline(nx, nz, m.points);
        mtnLift += Math.exp(-Math.pow(d / m.ridgeWidth, 2)) * m.peakHeight;
      }

      let riverCarve = 0;
      for (const r of RIVER_SYSTEMS) {
        const d = minDistToPolyline(nx, nz, r.points);
        riverCarve += Math.exp(-Math.pow(d / (r.width * 0.75), 2)) * 0.22;
      }

      const seaStorms = Math.exp(-Math.pow((nx - 0.1) * 3.5, 2) - Math.pow((nz - 0.78) * 3.5, 2)) * -1.1;
      const westCoast = Math.exp(-Math.pow((nx + 0.88) * 4.2, 2)) * -1.05;
      const postLand =
        Math.max(-0.45, 0.78 - Math.hypot(nx * 0.94, nz * 0.94) * 0.94) +
        mtnLift -
        riverCarve +
        seaStorms +
        westCoast +
        Math.sin(x * 0.45) * 0.1 +
        Math.cos(z * 0.45) * 0.08;
      this.postBreakingHeights[i] = postLand;

      // Biome vertex coloring from cartography.ts BIOME_REGIONS
      tmpColor.copy(baseLandColor);
      for (const b of BIOME_REGIONS) {
        const bd = Math.hypot(nx - b.center[0], nz - b.center[1]);
        if (bd < b.radius) {
          const t = 1 - bd / b.radius;
          tmpColor.lerp(new THREE.Color(b.colorHex), t * 0.85);
        }
      }
      if (mtnLift > 0.65) {
        tmpColor.lerp(peakColor, Math.min(0.85, (mtnLift - 0.65) * 0.55));
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.06,
      flatShading: state.quality === 'low',
    });
    this.terrainMesh = new THREE.Mesh(geo, terrainMat);
    this.root.add(this.terrainMesh);

    // Build 3D River Splines from RIVER_SYSTEMS
    const riverMat = new THREE.MeshBasicMaterial({ color: '#4da6e0', transparent: true, opacity: 0.88 });
    for (const r of RIVER_SYSTEMS) {
      const pts = r.points.map(([rx, rz]) => new THREE.Vector3(rx * 14, 0.58, rz * 12));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, r.width * 1.4, 6, false), riverMat);
      this.riversGroup.add(tube);
    }
    this.root.add(this.riversGroup);

    // Location Beacons & Uncertainty Rings
    this.markers = [];
    for (const loc of ATLAS_LOCATIONS) {
      const markerGeo = new THREE.CylinderGeometry(0.18, 0.32, 0.9, 8);
      const markerMat = new THREE.MeshStandardMaterial({
        color: '#d4af37',
        emissive: '#553f10',
        emissiveIntensity: 0.6,
      });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(loc.coords[0] * 14, 0.95 + loc.elevation, loc.coords[1] * 12);
      marker.userData = { locationId: loc.id, label: loc.name };
      this.markers.push(marker);
      this.root.add(marker);

      if (loc.uncertaintyRadius > 0.1) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(loc.uncertaintyRadius * 6, loc.uncertaintyRadius * 6 + 0.12, 32),
          new THREE.MeshBasicMaterial({ color: '#9b7ede', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(marker.position.x, 0.52, marker.position.z);
        this.uncertaintyGroup.add(ring);
      }
    }

    this.root.add(this.uncertaintyGroup, this.territoriesGroup, this.routesGroup);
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
    const showMountains = state.atlasLayers.mountains;

    if (this.terrainMesh && (Math.abs(blend - this.lastBlend) > 0.001 || showMountains !== this.lastMountains)) {
      this.lastBlend = blend;
      this.lastMountains = showMountains;
      const posAttr = this.terrainMesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let h = THREE.MathUtils.lerp(this.preBreakingHeights[i], this.postBreakingHeights[i], blend);
        if (!showMountains && h > 0.95) {
          h = 0.95 + (h - 0.95) * 0.15;
        }
        posAttr.setY(i, h);
      }
      posAttr.needsUpdate = true;
      this.terrainMesh.geometry.computeVertexNormals();
    }

    this.riversGroup.visible = state.atlasLayers.rivers && blend > 0.35;
    this.uncertaintyGroup.visible = state.atlasLayers.uncertainty;
    this.territoriesGroup.visible = state.atlasLayers.territories;
    this.routesGroup.visible = state.atlasLayers.routes;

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

    // Political Territory overlays for active era
    disposeObject3D(this.territoriesGroup);
    this.territoriesGroup.clear();
    for (const terr of POLITICAL_TERRITORIES) {
      if (!terr.eraIds.includes(state.eraId)) continue;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.02, 40),
        new THREE.MeshBasicMaterial({
          color: terr.colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.scale.set(terr.radiusX * 14, terr.radiusZ * 12, 1);
      ring.position.set(terr.center[0] * 14, 0.85, terr.center[1] * 12);
      this.territoriesGroup.add(ring);
    }

    // Era-active routes
    disposeObject3D(this.routesGroup);
    this.routesGroup.clear();
    for (const r of ATLAS_ROUTES) {
      if (!r.eraIds.includes(state.eraId)) continue;
      const from = ATLAS_LOCATIONS.find((l) => l.id === r.fromId);
      const to = ATLAS_LOCATIONS.find((l) => l.id === r.toId);
      if (!from || !to) continue;
      const p1 = new THREE.Vector3(from.coords[0] * 14, 1.2 + from.elevation, from.coords[1] * 12);
      const p2 = new THREE.Vector3(to.coords[0] * 14, 1.2 + to.elevation, to.coords[1] * 12);
      const mid = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 2.2, 0));
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.08, 6, false),
        new THREE.MeshBasicMaterial({
          color: r.kind === 'expedition' ? '#ff8b7b' : '#f0cf70',
          transparent: true,
          opacity: 0.85,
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
    this.riversGroup.clear();
    this.routesGroup.clear();
    this.territoriesGroup.clear();
    this.uncertaintyGroup.clear();
    this.markers = [];
    this.terrainMesh = null;
  }
}

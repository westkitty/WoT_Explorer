import * as THREE from 'three';
import { QualityPreset } from '../types/domain';
import { disposeObject3D, seededRandom } from './utils/disposal';

type AgentBehavior = 'idle' | 'travel' | 'work' | 'gather' | 'rest';

interface InhabitantAgent {
  pos: THREE.Vector3;
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  speed: number;
  state: AgentBehavior;
  pauseTimer: number;
  scale: number;
}

export class LivingWorldSystem {
  public readonly group = new THREE.Group();
  private agents: InhabitantAgent[] = [];
  private nodes: THREE.Vector3[] = [];
  private instancedBodies: THREE.InstancedMesh | null = null;
  private instancedHeads: THREE.InstancedMesh | null = null;
  private instancedTrunks: THREE.InstancedMesh | null = null;
  private instancedTrees: THREE.InstancedMesh | null = null;
  private hoverCraft: THREE.InstancedMesh | null = null;
  private particles: THREE.Points | null = null;
  private dummy = new THREE.Object3D();
  private treeBases: { x: number; z: number; scale: number; phase: number }[] = [];
  private hoverData: { radius: number; y: number; speed: number; angle: number }[] = [];

  public build(config: {
    seed: number;
    density: number;
    mode: 'vibrant' | 'academic' | 'strained' | 'fleeing' | 'pastoral' | 'sparse' | 'none';
    quality: QualityPreset;
    hasTrees: boolean;
    hasHoverCraft: boolean;
    particleColor?: string;
  }): void {
    this.clear();
    const rng = seededRandom(config.seed);

    // Build settlement navigation graph nodes
    this.nodes = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const r = 3.5 + rng() * 9.5;
      this.nodes.push(new THREE.Vector3(Math.cos(angle) * r, 0, Math.sin(angle) * r));
    }

    const qMult = config.quality === 'low' ? 0.45 : config.quality === 'medium' ? 0.75 : 1.0;
    const count = config.mode === 'none' ? 0 : Math.floor(config.density * 48 * qMult);

    if (count > 0) {
      const bodyGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.55, 6);
      const headGeo = new THREE.SphereGeometry(0.1, 6, 6);
      const bodyMat = new THREE.MeshStandardMaterial({
        color:
          config.mode === 'academic'
            ? '#d8d2c5'
            : config.mode === 'fleeing'
              ? '#7b6b5d'
              : config.mode === 'pastoral'
                ? '#788f6d'
                : '#b89b72',
        roughness: 0.75,
      });
      const headMat = new THREE.MeshStandardMaterial({ color: '#e6c9a8', roughness: 0.65 });

      this.instancedBodies = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
      this.instancedHeads = new THREE.InstancedMesh(headGeo, headMat, count);
      this.instancedBodies.castShadow = true;

      for (let i = 0; i < count; i++) {
        const start = this.nodes[Math.floor(rng() * this.nodes.length)];
        const dest = this.nodes[Math.floor(rng() * this.nodes.length)];
        this.agents.push({
          pos: start.clone(),
          from: start.clone(),
          to: dest.clone(),
          progress: rng(),
          speed: (config.mode === 'fleeing' ? 0.42 : 0.18) + rng() * 0.12,
          state: rng() > 0.35 ? 'travel' : 'work',
          pauseTimer: rng() * 2.5,
          scale: 0.9 + rng() * 0.25,
        });
      }
      this.group.add(this.instancedBodies, this.instancedHeads);
    }

    if (config.hasTrees) {
      const treeCount = Math.floor(34 * qMult);
      const trunkGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.75, 6);
      trunkGeo.translate(0, 0.37, 0);
      const trunkMat = new THREE.MeshStandardMaterial({ color: '#543f2d', roughness: 0.92 });
      const canopyGeo = new THREE.DodecahedronGeometry(0.68, 1);
      canopyGeo.translate(0, 1.25, 0);
      const treeMat = new THREE.MeshStandardMaterial({
        color: config.mode === 'strained' ? '#4f5740' : '#356846',
        roughness: 0.85,
      });
      this.instancedTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
      this.instancedTrees = new THREE.InstancedMesh(canopyGeo, treeMat, treeCount);
      for (let i = 0; i < treeCount; i++) {
        const angle = rng() * Math.PI * 2;
        const r = 6.5 + rng() * 14.5;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const s = 0.75 + rng() * 0.85;
        this.treeBases.push({ x, z, scale: s, phase: rng() * Math.PI * 2 });
        this.dummy.position.set(x, 0, z);
        this.dummy.scale.setScalar(s);
        this.dummy.rotation.set(0, rng() * Math.PI, 0);
        this.dummy.updateMatrix();
        this.instancedTrunks.setMatrixAt(i, this.dummy.matrix);
        this.instancedTrees.setMatrixAt(i, this.dummy.matrix);
      }
      this.instancedTrunks.instanceMatrix.needsUpdate = true;
      this.instancedTrees.instanceMatrix.needsUpdate = true;
      this.group.add(this.instancedTrunks, this.instancedTrees);
    }

    if (config.hasHoverCraft) {
      const craftCount = Math.floor(8 * qMult);
      const craftGeo = new THREE.CapsuleGeometry(0.18, 0.7, 4, 8);
      craftGeo.rotateZ(Math.PI / 2);
      const craftMat = new THREE.MeshStandardMaterial({
        color: '#f2e8cf',
        emissive: '#7bc6ff',
        emissiveIntensity: 0.45,
        metalness: 0.4,
        roughness: 0.25,
      });
      this.hoverCraft = new THREE.InstancedMesh(craftGeo, craftMat, craftCount);
      for (let i = 0; i < craftCount; i++) {
        this.hoverData.push({
          radius: 7 + rng() * 9,
          y: 4.5 + rng() * 4.5,
          speed: (rng() > 0.5 ? 1 : -1) * (0.18 + rng() * 0.16),
          angle: rng() * Math.PI * 2,
        });
      }
      this.group.add(this.hoverCraft);
    }

    if (config.particleColor) {
      const pCount = Math.floor(120 * qMult);
      const pos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pos[i * 3] = (rng() - 0.5) * 32;
        pos[i * 3 + 1] = 0.5 + rng() * 11;
        pos[i * 3 + 2] = (rng() - 0.5) * 32;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({
        color: config.particleColor,
        size: 0.14,
        transparent: true,
        opacity: 0.55,
      });
      this.particles = new THREE.Points(pGeo, pMat);
      this.group.add(this.particles);
    }
  }

  public update(dt: number, elapsed: number, reducedMotion: boolean): void {
    const motionScale = reducedMotion ? 0 : 1;

    if (this.instancedBodies && this.instancedHeads) {
      for (let i = 0; i < this.agents.length; i++) {
        const a = this.agents[i];
        if (motionScale > 0) {
          if (a.state === 'travel') {
            a.progress += dt * a.speed;
            if (a.progress >= 1) {
              a.progress = 0;
              a.from.copy(a.to);
              a.to = this.nodes[(i * 7 + Math.floor(elapsed * 3)) % this.nodes.length].clone();
              a.state = 'work';
              a.pauseTimer = 1.2 + (i % 4) * 0.4;
            }
            a.pos.lerpVectors(a.from, a.to, a.progress);
          } else {
            a.pauseTimer -= dt;
            if (a.pauseTimer <= 0) {
              a.state = 'travel';
            }
          }
        }
        const bob = motionScale > 0 && a.state === 'travel' ? Math.abs(Math.sin(elapsed * 6 + i)) * 0.06 : 0;
        this.dummy.position.set(a.pos.x, 0.28 * a.scale + bob, a.pos.z);
        this.dummy.scale.setScalar(a.scale);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.instancedBodies.setMatrixAt(i, this.dummy.matrix);

        this.dummy.position.set(a.pos.x, 0.66 * a.scale + bob, a.pos.z);
        this.dummy.updateMatrix();
        this.instancedHeads.setMatrixAt(i, this.dummy.matrix);
      }
      this.instancedBodies.instanceMatrix.needsUpdate = true;
      this.instancedHeads.instanceMatrix.needsUpdate = true;
    }

    if (this.instancedTrees && motionScale > 0) {
      for (let i = 0; i < this.treeBases.length; i++) {
        const t = this.treeBases[i];
        this.dummy.position.set(t.x, 0, t.z);
        this.dummy.scale.setScalar(t.scale);
        this.dummy.rotation.set(Math.sin(elapsed * 1.1 + t.phase) * 0.03, t.phase, 0);
        this.dummy.updateMatrix();
        this.instancedTrees.setMatrixAt(i, this.dummy.matrix);
      }
      this.instancedTrees.instanceMatrix.needsUpdate = true;
    }

    if (this.hoverCraft && motionScale > 0) {
      for (let i = 0; i < this.hoverData.length; i++) {
        const h = this.hoverData[i];
        h.angle += dt * h.speed;
        const x = Math.cos(h.angle) * h.radius;
        const z = Math.sin(h.angle) * h.radius;
        this.dummy.position.set(x, h.y + Math.sin(elapsed * 1.5 + i) * 0.2, z);
        this.dummy.scale.setScalar(1);
        this.dummy.rotation.set(0, -h.angle + Math.PI / 2, 0);
        this.dummy.updateMatrix();
        this.hoverCraft.setMatrixAt(i, this.dummy.matrix);
      }
      this.hoverCraft.instanceMatrix.needsUpdate = true;
    }

    if (this.particles && motionScale > 0) {
      this.particles.rotation.y += dt * 0.04;
    }
  }

  public clear(): void {
    disposeObject3D(this.group);
    this.group.clear();
    this.agents = [];
    this.nodes = [];
    this.treeBases = [];
    this.hoverData = [];
    this.instancedBodies = null;
    this.instancedHeads = null;
    this.instancedTrunks = null;
    this.instancedTrees = null;
    this.hoverCraft = null;
    this.particles = null;
  }

  public dispose(): void {
    this.clear();
  }
}

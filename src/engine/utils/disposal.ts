import * as THREE from 'three';

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        const record = m as unknown as Record<string, unknown>;
        for (const key of Object.keys(record)) {
          const val = record[key];
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            (val as THREE.Texture).dispose();
          }
        }
        m.dispose();
      }
    }
  });
}

export function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createProceduralStoneTexture(baseHex: string, veinHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const rng = seededRandom(42);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rng() > 0.5 ? veinHex : 'rgba(255,255,255,0.06)';
      const x = rng() * 256;
      const y = rng() * 256;
      const w = 2 + rng() * 14;
      const h = 1 + rng() * 4;
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDome(topHex: string, horizonHex: string): THREE.Mesh {
  const geo = new THREE.SphereGeometry(110, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(topHex) },
      horizonColor: { value: new THREE.Color(horizonHex) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = clamp(normalize(vWorldPosition).y * 1.45 + 0.12, 0.0, 1.0);
        gl_FragColor = vec4(mix(horizonColor, topColor, pow(h, 0.72)), 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

export function createTerrainGround(radius: number, colorHex: string, seed: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 48, 0, Math.PI * 2);
  // Use a subdivided ring-like plane for smooth peripheral falloff
  geo.dispose();
  const planeGeo = new THREE.PlaneGeometry(radius * 2, radius * 2, 44, 44);
  planeGeo.rotateX(-Math.PI / 2);
  const pos = planeGeo.attributes.position as THREE.BufferAttribute;
  const rng = seededRandom(seed);
  const phase = rng() * Math.PI * 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z) / radius;
    const flatCenter = Math.max(0, Math.min(1, (dist - 0.38) / 0.52));
    const hills = (Math.sin(x * 0.22 + phase) * 0.45 + Math.cos(z * 0.19 - phase) * 0.4) * flatCenter;
    const edgeDrop = dist > 0.85 ? -(dist - 0.85) * 6.5 : 0;
    pos.setY(i, hills + edgeDrop);
  }
  pos.needsUpdate = true;
  planeGeo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.92,
    metalness: 0.04,
  });
  const mesh = new THREE.Mesh(planeGeo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

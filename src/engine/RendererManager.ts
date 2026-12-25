import * as THREE from 'three';
import { QualityPreset } from '../types/domain';

export interface RenderDiagnostics {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export class RendererManager {
  public readonly renderer: THREE.WebGLRenderer;
  private container: HTMLElement;
  private resizeObserver: ResizeObserver;
  private quality: QualityPreset = 'medium';
  private frameCount = 0;
  private lastFpsSample = performance.now();
  private currentFps = 60;
  private lastFrameMs = 16.6;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('aria-label', 'Three.js Observatory Viewport');
    this.container.appendChild(this.renderer.domElement);

    this.applyQuality('medium');
    this.resize();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
  }

  public applyQuality(quality: QualityPreset): void {
    this.quality = quality;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    if (quality === 'low') {
      this.renderer.setPixelRatio(Math.min(dpr, 1.0));
      this.renderer.shadowMap.enabled = false;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
    } else {
      this.renderer.setPixelRatio(Math.min(dpr, 2.0));
      this.renderer.shadowMap.enabled = true;
    }
    this.resize();
  }

  public getQuality(): QualityPreset {
    return this.quality;
  }

  public resize(): { width: number; height: number } {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height, false);
    return { width, height };
  }

  public render(scene: THREE.Scene, camera: THREE.Camera, frameMs: number): void {
    this.renderer.render(scene, camera);
    this.lastFrameMs = frameMs;
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsSample >= 500) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.lastFpsSample));
      this.frameCount = 0;
      this.lastFpsSample = now;
    }
  }

  public getDiagnostics(): RenderDiagnostics {
    const info = this.renderer.info;
    return {
      fps: this.currentFps,
      frameTimeMs: Number(this.lastFrameMs.toFixed(2)),
      drawCalls: info.render.calls,
      triangles: info.render.triangles,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
    };
  }

  public dispose(): void {
    this.resizeObserver.disconnect();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

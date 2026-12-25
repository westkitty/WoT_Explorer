import * as THREE from 'three';

export class CameraController {
  public readonly camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;

  private target = new THREE.Vector3(0, 0, 0);
  private desiredTarget = new THREE.Vector3(0, 0, 0);

  private spherical = new THREE.Spherical(24, Math.PI / 3, 0.4);
  private desiredSpherical = new THREE.Spherical(24, Math.PI / 3, 0.4);

  private minDistance = 3;
  private maxDistance = 80;
  private isDragging = false;
  private lastPointer = { x: 0, y: 0 };
  private reducedMotion = false;
  private animating = false;

  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;
  private onWheelBound: (e: WheelEvent) => void;

  constructor(domElement: HTMLElement, aspect = 16 / 9) {
    this.domElement = domElement;
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.2, 400);
    this.syncCameraFromSpherical();

    this.onPointerDownBound = (e) => {
      if (e.button !== 0) return;
      this.isDragging = true;
      this.animating = false; // Interrupt automated transitions immediately
      this.lastPointer = { x: e.clientX, y: e.clientY };
    };

    this.onPointerMoveBound = (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };

      this.desiredSpherical.theta -= dx * 0.0065;
      this.desiredSpherical.phi = THREE.MathUtils.clamp(
        this.desiredSpherical.phi - dy * 0.0065,
        0.18,
        Math.PI * 0.48
      );
    };

    this.onPointerUpBound = () => {
      this.isDragging = false;
    };

    this.onWheelBound = (e) => {
      e.preventDefault();
      this.animating = false;
      const factor = 1 + Math.sign(e.deltaY) * 0.08;
      this.desiredSpherical.radius = THREE.MathUtils.clamp(
        this.desiredSpherical.radius * factor,
        this.minDistance,
        this.maxDistance
      );
    };

    this.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    this.domElement.addEventListener('wheel', this.onWheelBound, { passive: false });
  }

  public setAspect(width: number, height: number): void {
    this.camera.aspect = Math.max(0.1, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
  }

  public setDistanceBounds(minDist: number, maxDist: number): void {
    this.minDistance = minDist;
    this.maxDistance = maxDist;
    this.desiredSpherical.radius = THREE.MathUtils.clamp(this.desiredSpherical.radius, minDist, maxDist);
  }

  public focusOn(position: readonly [number, number, number], target: readonly [number, number, number]): void {
    const posVec = new THREE.Vector3(position[0], position[1], position[2]);
    const tgtVec = new THREE.Vector3(target[0], target[1], target[2]);
    const offset = posVec.clone().sub(tgtVec);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.radius = THREE.MathUtils.clamp(sph.radius, this.minDistance, this.maxDistance);
    sph.phi = THREE.MathUtils.clamp(sph.phi, 0.18, Math.PI * 0.48);

    this.desiredTarget.copy(tgtVec);
    this.desiredSpherical.copy(sph);
    this.animating = true;

    if (this.reducedMotion) {
      this.target.copy(this.desiredTarget);
      this.spherical.copy(this.desiredSpherical);
      this.syncCameraFromSpherical();
      this.animating = false;
    }
  }

  public orbitBy(dTheta: number, dPhi: number, dRadius = 0): void {
    this.desiredSpherical.theta += dTheta;
    this.desiredSpherical.phi = THREE.MathUtils.clamp(this.desiredSpherical.phi + dPhi, 0.18, Math.PI * 0.48);
    if (dRadius !== 0) {
      this.desiredSpherical.radius = THREE.MathUtils.clamp(
        this.desiredSpherical.radius + dRadius,
        this.minDistance,
        this.maxDistance
      );
    }
  }

  public update(dt: number): void {
    const damp = this.reducedMotion ? 1 : Math.min(1, dt * 6.5);
    this.target.lerp(this.desiredTarget, damp);
    this.spherical.radius = THREE.MathUtils.lerp(this.spherical.radius, this.desiredSpherical.radius, damp);
    this.spherical.phi = THREE.MathUtils.lerp(this.spherical.phi, this.desiredSpherical.phi, damp);

    // Shortest angular path for theta
    let dTheta = this.desiredSpherical.theta - this.spherical.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    this.spherical.theta += dTheta * damp;

    if (this.animating && this.target.distanceTo(this.desiredTarget) < 0.05) {
      this.animating = false;
    }
    this.syncCameraFromSpherical();
  }

  private syncCameraFromSpherical(): void {
    const offset = new THREE.Vector3().setFromSpherical(this.spherical);
    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);
  }

  public dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.domElement.removeEventListener('wheel', this.onWheelBound);
  }
}

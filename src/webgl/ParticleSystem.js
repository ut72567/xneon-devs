import * as THREE from 'three';
import { particleVertexShader, particleFragmentShader } from './shaders.js';
import { buildAllFormations } from './formations.js';

/**
 * Manages the Three.js WebGLRenderer, BufferGeometry point cloud,
 * GPU uniform updates, adaptive FPS quality scaling, resize/orientation
 * handling, and clean resource disposal.
 */
export class ParticleSystem {
  constructor(canvas, profile) {
    this.canvas = canvas;
    this.profile = profile;
    this.disposed = false;
    this.contextLost = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60
    );
    this.camera.position.set(0, 0, 6.4);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
      depth: false,
    });

    this.renderer.setClearColor(0x040406, 1);
    this.renderer.setPixelRatio(profile.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);

    // Performance watchdog state
    this.fpsSamples = [];
    this.hasDownscaled = false;

    // Build geometry with 7 formation targets + per-particle seed
    const {
      pos0,
      pos1,
      pos2,
      pos3,
      pos4,
      pos5,
      pos6,
      seeds,
    } = buildAllFormations(profile.particleCount);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(pos0, 3));
    this.geometry.setAttribute('aPos1', new THREE.BufferAttribute(pos1, 3));
    this.geometry.setAttribute('aPos2', new THREE.BufferAttribute(pos2, 3));
    this.geometry.setAttribute('aPos3', new THREE.BufferAttribute(pos3, 3));
    this.geometry.setAttribute('aPos4', new THREE.BufferAttribute(pos4, 3));
    this.geometry.setAttribute('aPos5', new THREE.BufferAttribute(pos5, 3));
    this.geometry.setAttribute('aPos6', new THREE.BufferAttribute(pos6, 3));
    this.geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    // Large static bounding sphere prevents accidental frustum culling during wide dispersion
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 25);

    this.uniforms = {
      uTime: { value: 0 },
      uStage: { value: 0 },
      uIntro: { value: profile.prefersReducedMotion ? 1.0 : 0.0 },
      uScrollProgress: { value: 0 },
      uPixelRatio: { value: profile.pixelRatio },
      uPointSizeScale: { value: profile.pointSizeScale },
      uFormationScale: { value: this.computeFormationScale(0) },
      uMotionScale: { value: profile.prefersReducedMotion ? 0.08 : 1.0 },
      uFocusOffset: { value: new THREE.Vector2(0, 0) },
      uPointerWorld: { value: new THREE.Vector2(0, 0) },
      uPointerStrength: { value: 0 },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.scene.add(this.points);

    this.onContextLost = this.handleContextLost.bind(this);
    this.onContextRestored = this.handleContextRestored.bind(this);
    this.canvas.addEventListener('webglcontextlost', this.onContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored, false);
  }

  computeFormationScale(stage = 0) {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const aspect = w / Math.max(1, h);

    let baseScale = 1.02;
    if (w < 600) {
      baseScale = Math.max(0.64, Math.min(0.84, aspect * 1.22));
    } else if (w < 1024) {
      baseScale = Math.max(0.78, Math.min(0.95, aspect * 0.94));
    }

    // Fit full 5-letter official XNEON logo + orbital halo cleanly inside portrait screens
    const visibleHalfW = Math.tan((50 * Math.PI) / 360) * 6.4 * aspect;
    const logoFitScale = Math.min(1.06, Math.max(0.38, (visibleHalfW * 0.88) / 3.05));
    const t = Math.max(0, Math.min(1, (stage - 5.0) / 0.95));
    const smoothT = t * t * (3 - 2 * t);
    return baseScale + (logoFitScale - baseScale) * smoothT;
  }

  handleContextLost(event) {
    event.preventDefault();
    this.contextLost = true;
  }

  handleContextRestored() {
    this.contextLost = false;
  }

  resize(width, height, profile) {
    if (this.disposed || !width || !height) return;
    this.profile = profile;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    const targetRatio = this.hasDownscaled ? Math.min(profile.pixelRatio, 1.0) : profile.pixelRatio;
    this.renderer.setPixelRatio(targetRatio);
    this.renderer.setSize(width, height, false);
    this.uniforms.uPixelRatio.value = targetRatio;
    this.uniforms.uPointSizeScale.value = profile.pointSizeScale;
    this.uniforms.uFormationScale.value = this.computeFormationScale(this.uniforms.uStage.value);
    this.uniforms.uMotionScale.value = profile.prefersReducedMotion ? 0.08 : 1.0;
  }

  /**
   * Monitors real frame times and smoothly reduces pixel ratio once
   * if an older mobile GPU struggles below ~32 FPS.
   */
  monitorPerformance(deltaSec) {
    if (this.hasDownscaled || deltaSec <= 0 || deltaSec > 0.25) return;
    this.fpsSamples.push(deltaSec);
    if (this.fpsSamples.length < 45) return;

    const avgDelta = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    this.fpsSamples.length = 0;

    if (avgDelta > 0.034 && this.uniforms.uPixelRatio.value > 1.05) {
      this.hasDownscaled = true;
      this.renderer.setPixelRatio(1.0);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.uniforms.uPixelRatio.value = 1.0;
    }
  }

  render({
    elapsedSec,
    deltaSec,
    stage,
    introProgress,
    scrollProgress,
    focusOffsetX,
    focusOffsetY,
    pointerWorldX,
    pointerWorldY,
    pointerStrength,
    cameraOffsetX,
    cameraOffsetY,
  }) {
    if (this.disposed || this.contextLost) return;

    this.monitorPerformance(deltaSec);

    this.uniforms.uTime.value = elapsedSec;
    this.uniforms.uStage.value = stage;
    this.uniforms.uIntro.value = introProgress;
    this.uniforms.uScrollProgress.value = scrollProgress;
    this.uniforms.uFormationScale.value = this.computeFormationScale(stage);
    this.uniforms.uFocusOffset.value.set(focusOffsetX, focusOffsetY);
    this.uniforms.uPointerWorld.value.set(pointerWorldX, pointerWorldY);
    this.uniforms.uPointerStrength.value = pointerStrength;

    // Subtle parallax camera orbit responding to pointer
    this.camera.position.x = cameraOffsetX;
    this.camera.position.y = cameraOffsetY;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}

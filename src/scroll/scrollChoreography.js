/**
 * Scroll choreography controller mapping vertical page scroll (and reverse scroll)
 * to continuous particle morph stages (0.0 -> 6.0), responsive desktop/mobile
 * focal offsets, active scene metadata, and smooth pointer interaction.
 */

export const SCENE_DEFS = [
  { id: 'scene-hero', sceneLabel: '01 / FORMATION', title: 'Core Singularity', stage: 0.0 },
  { id: 'scene-intro', sceneLabel: '02 / DISASSEMBLY', title: 'Particle Dispersion', stage: 1.0 },
  { id: 'scene-stats', sceneLabel: '02 / DISPERSION', title: 'Telemetry Field', stage: 1.12 },
  { id: 'scene-updates', sceneLabel: '03 / TRANSFORMATION', title: 'Kernel Topology', stage: 2.0 },
  { id: 'product-forgix', sceneLabel: '04A / FORGIX', title: 'Partition Monolith', stage: 3.0 },
  { id: 'product-keevo', sceneLabel: '04B / KEEVO', title: 'Workspace Vault', stage: 4.0 },
  { id: 'product-kinora', sceneLabel: '04C / KINORA OS', title: 'Microkernel Wave', stage: 5.0 },
  { id: 'scene-engineering', sceneLabel: '04 / ENGINEERING', title: 'Architecture Synthesis', stage: 5.48 },
  { id: 'scene-final', sceneLabel: '05 / ASSEMBLY', title: 'XNEON Identity', stage: 6.0 },
];

export class ScrollChoreography {
  constructor(profile) {
    this.profile = profile;
    this.anchors = [];

    this.targetScrollY = window.scrollY || 0;
    this.smoothScrollY = this.targetScrollY;
    this.maxScroll = 1;

    this.pointerNDCX = 0;
    this.pointerNDCY = 0;
    this.smoothPointerX = 0;
    this.smoothPointerY = 0;
    this.pointerStrength = 0;
    this.targetPointerStrength = 0;

    this.introProgress = profile.prefersReducedMotion ? 1.0 : 0.0;
    this.currentStage = 0;
    this.currentSceneIndex = 0;

    this.measureAnchors();
  }

  updateProfile(profile) {
    this.profile = profile;
    if (profile.prefersReducedMotion) {
      this.introProgress = 1.0;
      this.smoothScrollY = this.targetScrollY;
    }
    this.measureAnchors();
  }

  /**
   * Measures real DOM vertical positions of the 7 choreography anchors so that
   * particle morphs synchronize accurately on desktop, tablet, and mobile.
   */
  measureAnchors() {
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const vh = window.innerHeight || 720;
    this.maxScroll = Math.max(1, docHeight - vh);

    const measured = [];
    for (let i = 0; i < SCENE_DEFS.length; i++) {
      const def = SCENE_DEFS[i];
      const el = document.getElementById(def.id);
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const absTop = rect.top + (window.scrollY || 0);
      let triggerY;
      if (i === 0) {
        triggerY = 0;
      } else if (i === SCENE_DEFS.length - 1) {
        triggerY = Math.min(this.maxScroll, Math.max(0, absTop - vh * 0.25));
      } else {
        triggerY = Math.max(0, Math.min(this.maxScroll, absTop - vh * 0.22));
      }
      measured.push({
        index: i,
        stage: def.stage,
        sceneLabel: def.sceneLabel,
        title: def.title,
        y: triggerY,
      });
    }

    // Ensure strictly increasing trigger Y coordinates
    for (let i = 1; i < measured.length; i++) {
      if (measured[i].y <= measured[i - 1].y) {
        measured[i].y = measured[i - 1].y + 80;
      }
    }
    this.anchors = measured;
  }

  onScroll() {
    this.targetScrollY = Math.max(0, Math.min(this.maxScroll, window.scrollY || 0));
  }

  onPointerMove(clientX, clientY, isTouch = false) {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.pointerNDCX = (clientX / w) * 2 - 1;
    this.pointerNDCY = -((clientY / h) * 2 - 1);
    this.targetPointerStrength = isTouch ? 1.15 : 1.0;
  }

  onPointerLeave() {
    this.targetPointerStrength = 0;
  }

  /**
   * Maps smoothed scrollY to continuous stage [0.0 .. 6.0] with gentle plateau
   * flattening around each anchor so formations rest cleanly while reading.
   */
  computeStageFromScroll(scrollY) {
    if (this.anchors.length < 2) return 0;

    if (scrollY <= this.anchors[0].y) return this.anchors[0].stage;
    const last = this.anchors[this.anchors.length - 1];
    if (scrollY >= last.y) return last.stage;

    for (let i = 0; i < this.anchors.length - 1; i++) {
      const a = this.anchors[i];
      const b = this.anchors[i + 1];
      if (scrollY >= a.y && scrollY <= b.y) {
        const span = Math.max(1, b.y - a.y);
        const t = (scrollY - a.y) / span;
        // Smooth S-curve with gentle arrival/departure plateau
        const smooth = t * t * (3 - 2 * t);
        return a.stage + (b.stage - a.stage) * smooth;
      }
    }
    return 0;
  }

  /**
   * Computes viewport-aware XY world offset so product sculptures frame cleanly
   * next to editorial copy on desktop while remaining centered on mobile.
   */
  computeFocusOffset(stage) {
    const w = window.innerWidth || 1280;
    const clamped = Math.max(0, Math.min(6, stage));
    const idxA = Math.floor(clamped);
    const idxB = Math.min(6, idxA + 1);
    const t = clamped - idxA;
    const smoothT = t * t * (3 - 2 * t);

    if (w < 1024) {
      const mobileBaseY = w < 640 ? 0.14 : 0.08;
      const mobileFinalY = w < 640 ? 0.68 : 0.64;
      const logoPull = Math.max(0, Math.min(1, (clamped - 5.1) / 0.9));
      const smoothPull = logoPull * logoPull * (3 - 2 * logoPull);
      return { x: 0, y: mobileBaseY + (mobileFinalY - mobileBaseY) * smoothPull };
    }

    // Keyframe offsets per stage [0..6]; Stage 6 elevates official XNEON logo above final editorial copy
    const offsetsX = [0.0, 0.0, 0.65, 1.32, -1.32, 1.32, 0.0];
    const offsetsY = [0.04, 0.0, 0.02, 0.0, 0.0, 0.0, 0.66];

    return {
      x: offsetsX[idxA] + (offsetsX[idxB] - offsetsX[idxA]) * smoothT,
      y: offsetsY[idxA] + (offsetsY[idxB] - offsetsY[idxA]) * smoothT,
    };
  }

  step(deltaSec) {
    // Advance initial sphere assembly over ~1.25s on first load
    if (this.introProgress < 1.0) {
      this.introProgress = Math.min(1.0, this.introProgress + deltaSec * 0.82);
    }

    // Frame-rate independent damping for scroll & pointer (instant under reducedMotion)
    if (this.profile.prefersReducedMotion) {
      this.smoothScrollY = this.targetScrollY;
      this.pointerStrength = 0;
    } else {
      const scrollEase = 1 - Math.exp(-deltaSec * 10.5);
      this.smoothScrollY += (this.targetScrollY - this.smoothScrollY) * scrollEase;

      const ptrEase = 1 - Math.exp(-deltaSec * 9.0);
      this.smoothPointerX += (this.pointerNDCX - this.smoothPointerX) * ptrEase;
      this.smoothPointerY += (this.pointerNDCY - this.smoothPointerY) * ptrEase;
      this.pointerStrength += (this.targetPointerStrength - this.pointerStrength) * (1 - Math.exp(-deltaSec * 5.0));

      // Decay touch/pointer impulse slowly if stationary
      this.targetPointerStrength *= Math.exp(-deltaSec * 1.4);
    }

    const scrollProgress = Math.max(0, Math.min(1, this.smoothScrollY / this.maxScroll));
    const stage = this.computeStageFromScroll(this.smoothScrollY);
    this.currentStage = stage;
    this.currentSceneIndex = Math.min(
      SCENE_DEFS.length - 1,
      Math.max(0, Math.round(stage))
    );

    const focus = this.computeFocusOffset(stage);

    // Project pointer NDC onto z=0 plane for camera at z=6.4, fov=50 deg
    const aspect = (window.innerWidth || 1) / Math.max(1, window.innerHeight || 1);
    const halfH = Math.tan((50 * Math.PI) / 360) * 6.4;
    const halfW = halfH * aspect;

    const motionMult = this.profile.prefersReducedMotion ? 0.0 : 1.0;

    return {
      scrollProgress,
      stage,
      sceneIndex: this.currentSceneIndex,
      sceneMeta: SCENE_DEFS[this.currentSceneIndex],
      introProgress: this.introProgress,
      focusOffsetX: focus.x,
      focusOffsetY: focus.y,
      pointerWorldX: this.smoothPointerX * halfW,
      pointerWorldY: this.smoothPointerY * halfH,
      pointerStrength: this.pointerStrength * motionMult,
      cameraOffsetX: this.smoothPointerX * 0.24 * motionMult,
      cameraOffsetY: this.smoothPointerY * 0.16 * motionMult,
    };
  }
}

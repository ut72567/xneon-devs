import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

import './styles/main.css';
import { detectWebGLSupport, getDeviceProfile } from './webgl/deviceProfile.js';
import { ParticleSystem } from './webgl/ParticleSystem.js';
import { WebGLFallback } from './webgl/WebGLFallback.js';
import { ScrollChoreography } from './scroll/scrollChoreography.js';
import { initUIInteractions } from './sections/uiInteractions.js';

function bootstrap() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const webgl = detectWebGLSupport();
  let profile = getDeviceProfile();
  let motionOverride = null;

  const applyMotionOverride = (reduced) => {
    motionOverride = reduced;
    profile = {
      ...getDeviceProfile(),
      prefersReducedMotion: reduced,
    };
    choreography.updateProfile(profile);
    rendererImpl.resize(window.innerWidth, window.innerHeight, profile);
  };

  let rendererImpl;
  let usingFallback = !webgl.supported;
  if (webgl.supported) {
    try {
      rendererImpl = new ParticleSystem(canvas, profile);
    } catch {
      usingFallback = true;
      rendererImpl = new WebGLFallback(canvas, profile);
    }
  } else {
    rendererImpl = new WebGLFallback(canvas, profile);
  }

  const choreography = new ScrollChoreography(profile);

  // Update telemetry readouts
  const countHud = document.getElementById('hud-particle-count');
  if (countHud) {
    countHud.textContent = !usingFallback
      ? `WEBGL${webgl.version} // ${profile.particleCount.toLocaleString()} PARTICLES`
      : '2D FALLBACK FIELD // COMPATIBILITY MODE';
  }
  const footerTech = document.getElementById('footer-renderer-info');
  if (footerTech) {
    footerTech.textContent = !usingFallback
      ? `WebGL${webgl.version} GPU Point Cloud (${profile.tier.toUpperCase()})`
      : '2D Canvas Compatibility Mode';
  }

  const ui = initUIInteractions({
    onMotionOverrideChange: applyMotionOverride,
    onLayoutMutated: () => {
      requestAnimationFrame(() => choreography.measureAnchors());
    },
  });

  // Scroll & Pointer listeners (passive so mobile touch scroll is never blocked)
  const onScroll = () => choreography.onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const onPointerMove = (e) => {
    choreography.onPointerMove(e.clientX, e.clientY, e.pointerType === 'touch');
  };
  const onPointerLeave = () => choreography.onPointerLeave();
  const onTouchMove = (e) => {
    if (e.touches && e.touches.length > 0) {
      choreography.onPointerMove(e.touches[0].clientX, e.touches[0].clientY, true);
    }
  };

  window.addEventListener('pointerdown', onPointerMove, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('touchstart', onTouchMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });

  // Debounced resize & orientation handling
  let resizeTimer = null;
  const handleResize = () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const next = getDeviceProfile();
      if (motionOverride !== null) {
        next.prefersReducedMotion = motionOverride;
      }
      profile = next;
      rendererImpl.resize(window.innerWidth, window.innerHeight, profile);
      choreography.updateProfile(profile);
    }, 120);
  };
  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('orientationchange', handleResize, { passive: true });

  // Observe reduced motion system preference changes
  const motionMedia = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  motionMedia?.addEventListener?.('change', (e) => {
    if (motionOverride === null) {
      applyMotionOverride(e.matches);
    }
  });

  // Re-measure anchors after web fonts settle
  document.fonts?.ready?.then(() => {
    choreography.measureAnchors();
  });

  // Main requestAnimationFrame render loop with visibility pause
  let rafId = 0;
  let lastTime = performance.now();
  let elapsedSec = 0;
  let isVisible = !document.hidden;

  function frame(now) {
    if (!isVisible) return;
    const rawDelta = (now - lastTime) / 1000;
    lastTime = now;
    const deltaSec = Math.min(0.064, Math.max(0.001, rawDelta));
    elapsedSec += deltaSec;

    const state = choreography.step(deltaSec);
    rendererImpl.render({
      elapsedSec,
      deltaSec,
      ...state,
    });
    ui.updateHUD(state);

    rafId = requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
    if (isVisible) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });

  // Expose lightweight debug telemetry hook (read-only) for verification
  window.__XNEON_STATE__ = () => ({
    stage: choreography.currentStage,
    sceneIndex: choreography.currentSceneIndex,
    scrollProgress: choreography.smoothScrollY / choreography.maxScroll,
    particleCount: profile.particleCount,
    tier: profile.tier,
    webglSupported: !usingFallback,
  });

  rafId = requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

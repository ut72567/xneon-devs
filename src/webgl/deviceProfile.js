/**
 * Probes device capabilities, WebGL support, and motion preferences
 * to adapt particle budgets and render quality smoothly on Android phones,
 * tablets, and desktop workstations.
 */

export function detectWebGLSupport() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' }) ||
      testCanvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' }) ||
      testCanvas.getContext('experimental-webgl');
    if (!gl) return { supported: false, version: 0, maxVertexAttribs: 0 };
    const maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 8;
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();
    return {
      supported: true,
      version: isWebGL2 ? 2 : 1,
      maxVertexAttribs,
    };
  } catch {
    return { supported: false, version: 0, maxVertexAttribs: 0 };
  }
}

export function getDeviceProfile() {
  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 720;
  const dpr = window.devicePixelRatio || 1;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isMobileViewport = width < 768;
  const isTabletViewport = width >= 768 && width < 1080;

  let tier = 'high';
  if (isMobileViewport || isCoarsePointer || cores <= 4 || memory <= 3) {
    tier = cores <= 4 && memory <= 2 ? 'low' : 'medium';
    if (!isMobileViewport && !isCoarsePointer && cores >= 6 && memory >= 4) {
      tier = 'high';
    }
  } else if (isTabletViewport || cores <= 6) {
    tier = 'medium';
  }

  let particleCount = 16500;
  let pixelRatioCap = 1.75;
  let pointSizeScale = 1.0;

  if (tier === 'low') {
    particleCount = 5600;
    pixelRatioCap = 1.25;
    pointSizeScale = 1.24;
  } else if (tier === 'medium') {
    particleCount = isMobileViewport ? 7600 : 11500;
    pixelRatioCap = 1.5;
    pointSizeScale = isMobileViewport ? 1.20 : 1.06;
  }

  if (prefersReducedMotion) {
    particleCount = Math.min(particleCount, 7500);
  }

  return {
    tier,
    particleCount,
    pixelRatio: Math.min(dpr, pixelRatioCap),
    pointSizeScale,
    isMobileViewport,
    isTabletViewport,
    isCoarsePointer,
    prefersReducedMotion,
    viewportAspect: width / Math.max(1, height),
  };
}

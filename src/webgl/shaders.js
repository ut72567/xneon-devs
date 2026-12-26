/**
 * Custom GLSL vertex & fragment shaders for XNEON DEVS scroll-driven
 * GPU particle morphing, curl-swirl dispersion, pointer field interaction,
 * and crisp, high-contrast dark-crimson particle illumination.
 */

export const particleVertexShader = /* glsl */ `
  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute vec3 aPos3;
  attribute vec3 aPos4;
  attribute vec3 aPos5;
  attribute vec3 aPos6;
  attribute vec4 aSeed; // x: stagger/phase, y: sizeRand, z: depthBias, w: highlightTier

  uniform float uTime;
  uniform float uStage;          // 0.0 -> 6.0 continuous morph stage
  uniform float uIntro;          // 0.0 -> 1.0 initial assembly curve
  uniform float uScrollProgress; // 0.0 -> 1.0 global page scroll
  uniform float uPixelRatio;
  uniform float uPointSizeScale;
  uniform float uFormationScale;
  uniform float uMotionScale;    // 1.0 normal, ~0.08 reduced motion
  uniform vec2 uFocusOffset;     // viewport-aware XY shift in world units
  uniform vec2 uPointerWorld;    // pointer XY projected onto z=0 plane
  uniform float uPointerStrength;

  varying float vAlpha;
  varying float vColorMix;
  varying float vHighlight;
  varying float vDepth;
  varying float vLogoLock;

  vec3 getFormationPos(float idx) {
    if (idx < 0.5) return position;
    if (idx < 1.5) return aPos1;
    if (idx < 2.5) return aPos2;
    if (idx < 3.5) return aPos3;
    if (idx < 4.5) return aPos4;
    if (idx < 5.5) return aPos5;
    return aPos6;
  }

  mat2 rot2D(float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return mat2(c, -s, s, c);
  }

  // Fast analytical 3D divergence-free-like curl field for organic particle flight
  vec3 computeFlowField(vec3 p, float t, float seed) {
    float f1 = sin(p.y * 1.45 + t * 0.7 + seed * 6.2831);
    float f2 = cos(p.z * 1.35 - t * 0.55 + seed * 4.17);
    float f3 = sin(p.x * 1.55 + t * 0.65 - seed * 5.31);
    return vec3(
      f1 * 0.85 + cos(p.z * 0.9 + seed * 3.1) * 0.45,
      f2 * 0.85 + sin(p.x * 0.95 - seed * 2.7) * 0.45,
      f3 * 0.95 + cos(p.y * 1.1 + seed * 4.8) * 0.45
    );
  }

  void main() {
    float clampedStage = clamp(uStage, 0.0, 6.0);
    float segA = floor(clampedStage);
    float segB = min(6.0, segA + 1.0);
    float rawT = clampedStage - segA;

    vec3 posA = getFormationPos(segA);
    vec3 posB = getFormationPos(segB);

    // Per-particle staggered timing so structures peel apart & lock organically
    float stagger = 0.34;
    float delay = aSeed.x * stagger;
    float localT = clamp((rawT - delay) / (1.0 - stagger), 0.0, 1.0);
    float easeT = localT * localT * localT * (localT * (localT * 6.0 - 15.0) + 10.0);

    vec3 morphed = mix(posA, posB, easeT);

    // Mid-transition arc: particles break into curved 3D ribbons and depth currents
    float arc = sin(easeT * 3.14159265);
    float isTransitioning = step(0.001, abs(segB - segA));
    float flightAmp = arc * isTransitioning * uMotionScale;

    if (flightAmp > 0.001) {
      float swirlAngle = flightAmp * (aSeed.y - 0.5) * 2.25;
      morphed.xz = rot2D(swirlAngle) * morphed.xz;
      morphed.xy = rot2D(swirlAngle * 0.42) * morphed.xy;

      vec3 flow = computeFlowField(morphed * 0.72, uTime * 0.45 + uScrollProgress * 5.0, aSeed.x);
      morphed += flow * flightAmp * 1.18;

      // Radial burst + Z-depth fly-by
      float radialLen = max(0.001, length(morphed));
      morphed += (morphed / radialLen) * flightAmp * (0.45 + aSeed.z * 0.85);
      morphed.z += flightAmp * (aSeed.z - 0.42) * 2.4;
    }

    // Initial arrival assembly from scattered nebula into Scene 1 Sphere
    float introInv = 1.0 - uIntro;
    if (introInv > 0.001) {
      float introEase = introInv * introInv;
      vec3 introSpread = vec3(
        (aSeed.x - 0.5) * 4.8,
        (aSeed.y - 0.5) * 3.6,
        (aSeed.z - 0.35) * 4.2
      );
      morphed = mix(morphed, morphed + introSpread, introEase * uMotionScale);
      morphed.xz = rot2D(introEase * 1.35 * uMotionScale) * morphed.xz;
    }

    // Stabilize final official XNEON logo so wordmark reads clearly face-on
    float logoStabilize = smoothstep(5.22, 5.98, clampedStage);
    vLogoLock = logoStabilize;

    // Subtle living micro-drift (tightened on final logo so edges stay razor-sharp)
    float breathPhase = uTime * 0.85 + aSeed.x * 6.283185;
    float driftAmp = mix(0.028, 0.006, logoStabilize);
    vec3 microDrift = vec3(
      sin(breathPhase) * driftAmp,
      cos(breathPhase * 0.83 + aSeed.y * 3.0) * driftAmp,
      sin(breathPhase * 0.67 + aSeed.z * 4.0) * driftAmp
    ) * uMotionScale;
    morphed += microDrift;

    // Continuous scroll-linked + ambient rotation, smoothly locking front-facing for final logo
    float scrollSpin = uScrollProgress * 4.8 + uTime * 0.085 * uMotionScale;
    float gentleSway = sin(uTime * 0.32) * 0.045 * uMotionScale;
    float effectiveSpin = mix(scrollSpin, gentleSway, logoStabilize);
    morphed.xz = rot2D(effectiveSpin) * morphed.xz;

    float tiltX = sin(uScrollProgress * 3.14159 * 1.5 + uTime * 0.14 * uMotionScale) * 0.22;
    tiltX = mix(tiltX, 0.02, logoStabilize);
    morphed.yz = rot2D(tiltX) * morphed.yz;

    // Scale for device viewport and offset for desktop/tablet editorial framing
    morphed *= uFormationScale;
    morphed.xy += uFocusOffset;

    // Interactive pointer repulsion & crimson wake
    float pointerGlow = 0.0;
    if (uPointerStrength > 0.005) {
      vec2 toParticle = morphed.xy - uPointerWorld;
      float dist = length(toParticle);
      float radius = 1.40 * uFormationScale;
      if (dist < radius) {
        float force = (1.0 - dist / radius);
        force = force * force * uPointerStrength;
        vec2 pushDir = dist > 0.0001 ? toParticle / dist : vec2(0.0, 1.0);
        vec2 tangent = vec2(-pushDir.y, pushDir.x);
        morphed.xy += (pushDir * 0.34 + tangent * 0.20) * force * uMotionScale;
        morphed.z += 0.28 * force * uMotionScale;
        pointerGlow = force;
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(morphed, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Distinguishable yet crisp dot sizes across both desktop and high-DPI Android displays
    float perspectiveDepth = max(1.4, -mvPosition.z);
    float baseSize = mix(11.0, 23.0, aSeed.y);
    baseSize *= mix(1.0, 0.88, logoStabilize);
    float energyBoost = 1.0 + flightAmp * 0.24 + pointerGlow * 0.40;
    float computedSize = baseSize * uPointSizeScale * uPixelRatio * energyBoost / perspectiveDepth;

    gl_PointSize = clamp(computedSize, 2.2 * uPixelRatio, 26.0 * uPixelRatio);

    float depthNorm = clamp((mvPosition.z + 10.5) / 11.0, 0.0, 1.0);
    vDepth = depthNorm;
    vColorMix = clamp(aSeed.z * 0.78 + flightAmp * 0.22, 0.0, 1.0);
    vHighlight = clamp(step(0.86, aSeed.w) * (aSeed.w - 0.86) * 3.8 + pointerGlow * 0.80 + flightAmp * 0.20, 0.0, 1.0);

    float nearFade = smoothstep(0.3, 2.1, -mvPosition.z);
    float farFade = 1.0 - smoothstep(11.2, 17.5, -mvPosition.z);
    float baseAlpha = mix(0.46, 0.84, depthNorm) + flightAmp * 0.10;
    baseAlpha = mix(baseAlpha, 0.58 + depthNorm * 0.24, logoStabilize);
    vAlpha = clamp(baseAlpha * nearFade * farFade * (0.55 + 0.45 * uIntro), 0.12, 0.88);
  }
`;

export const particleFragmentShader = /* glsl */ `
  precision mediump float;

  varying float vAlpha;
  varying float vColorMix;
  varying float vHighlight;
  varying float vDepth;
  varying float vLogoLock;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Crisp anti-aliased dot body + tight dark-crimson rim (high clarity without blurry bloom)
    float dotCore = smoothstep(0.64, 0.14, d);
    float tightRim = pow(max(0.0, 1.0 - d), 2.4) * 0.34;
    float intensity = clamp(dotCore * 0.88 + tightRim, 0.0, 1.0);

    // Rich burgundy & dark arterial crimson palette with clear contrast against #040406
    vec3 deepBurgundy   = vec3(0.42, 0.025, 0.085);
    vec3 darkCrimson    = vec3(0.78, 0.055, 0.165);
    vec3 crimsonCore    = vec3(0.96, 0.130, 0.255);
    vec3 emberHighlight = vec3(1.00, 0.420, 0.480);

    vec3 baseColor = mix(deepBurgundy, darkCrimson, smoothstep(0.05, 0.60, vColorMix));
    baseColor = mix(baseColor, crimsonCore, smoothstep(0.46, 1.0, vColorMix) * 0.72 + vDepth * 0.25);

    // Controlled ember accent on dot centers & pointer wake without white blowout
    float emberMix = dotCore * (0.08 + vHighlight * 0.28 + vLogoLock * 0.10);
    vec3 finalColor = mix(baseColor, emberHighlight, clamp(emberMix, 0.0, 0.42));

    float alpha = intensity * vAlpha;
    gl_FragColor = vec4(finalColor * (0.94 + vHighlight * 0.20), alpha);
  }
`;

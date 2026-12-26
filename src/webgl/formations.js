import { XNEON_LOGO_POINTS } from './xneonLogoPoints.js';

/**
 * Procedural 3D geometric & architectural particle formation builders
 * for XNEON DEVS. Every formation produces exact (x, y, z) coordinates
 * in world space for `count` particles using deterministic seeded sampling.
 */

function createRng(seed) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rotatePoint(x, y, z, rx, ry, rz) {
  // Rotate around X
  let cy = Math.cos(rx), sy = Math.sin(rx);
  let y1 = y * cy - z * sy;
  let z1 = y * sy + z * cy;
  // Rotate around Y
  let cx = Math.cos(ry), sx = Math.sin(ry);
  let x2 = x * cx + z1 * sx;
  let z2 = -x * sx + z1 * cx;
  // Rotate around Z
  let cz = Math.cos(rz), sz = Math.sin(rz);
  let x3 = x2 * cz - y1 * sz;
  let y3 = x2 * sz + y1 * cz;
  return [x3, y3, z2];
}

function sampleSegment(ax, ay, az, bx, by, bz, t, jitter, rand) {
  const jx = (rand() - 0.5) * jitter;
  const jy = (rand() - 0.5) * jitter;
  const jz = (rand() - 0.5) * jitter;
  return [
    ax + (bx - ax) * t + jx,
    ay + (by - ay) * t + jy,
    az + (bz - az) * t + jz,
  ];
}

/**
 * Scene 1 — Formation: Massive 3D Digital Core Sphere with tectonic ridges,
 * inner incandescent lattice, and 3 tilted orbital telemetry rings.
 */
function buildDigitalSphere(count, rand) {
  const out = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const shellCount = Math.floor(count * 0.56);
  const ringCount = Math.floor(count * 0.24);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < shellCount) {
      const k = i / shellCount;
      const y = 1 - k * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const phi = Math.acos(Math.max(-1, Math.min(1, y)));

      // Subtle quantized tectonic ridges for a sculpted digital globe look
      const ridge = Math.sin(theta * 6) * Math.cos(phi * 5) * 0.065;
      const radius = 2.12 + ridge + (rand() - 0.5) * 0.04;

      out[idx] = Math.cos(theta) * rSlice * radius;
      out[idx + 1] = y * radius;
      out[idx + 2] = Math.sin(theta) * rSlice * radius;
    } else if (i < shellCount + ringCount) {
      const rIdx = i - shellCount;
      const ringBand = rIdx % 3;
      const angle = (rIdx / ringCount) * Math.PI * 2 * 3 + (rand() - 0.5) * 0.04;
      const ringRadius = 2.48 + ringBand * 0.22 + (rand() - 0.5) * 0.04;
      const rx = Math.cos(angle) * ringRadius;
      const ry = (rand() - 0.5) * 0.035;
      const rz = Math.sin(angle) * ringRadius;

      const tilts = [
        [0.42, 0.25, -0.32],
        [-0.68, 0.52, 0.45],
        [0.95, -0.38, 0.18],
      ][ringBand];

      const [px, py, pz] = rotatePoint(rx, ry, rz, tilts[0], tilts[1], tilts[2]);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      // Inner volumetric core lattice
      const u = rand();
      const v = rand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 0.35 + Math.pow(rand(), 0.7) * 1.15;
      out[idx] = r * Math.sin(phi) * Math.cos(theta);
      out[idx + 1] = r * Math.cos(phi);
      out[idx + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
  }
  return out;
}

/**
 * Scene 2 — Disassembly: Wide 3D viewport-spanning spiral currents & depth embers.
 */
function buildDisassemblyField(count, rand) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const branch = i % 3;
    if (i % 5 !== 0) {
      // Sweeping diagonal 3D particle currents across the screen
      const u = (rand() - 0.5) * 13.5;
      const wave = Math.sin(u * 0.55 + branch * 2.094) * 1.55;
      const spread = (rand() - 0.5) * 2.1;
      const x = u;
      const y = wave + (branch - 1) * 1.35 + spread * 0.85;
      const z = Math.cos(u * 0.45 + branch * 1.8) * 2.2 + (rand() - 0.5) * 2.6;
      const [px, py, pz] = rotatePoint(x, y, z, 0.18, -0.14, 0.24);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      // Ambient cosmic depth embers around camera frustum
      out[idx] = (rand() - 0.5) * 12.8;
      out[idx + 1] = (rand() - 0.5) * 7.6;
      out[idx + 2] = (rand() - 0.5) * 7.2;
    }
  }
  return out;
}

/**
 * Scene 3 — Transformation: Sculpted (3,5) Torus Knot + Kernel Axis & Signal Rings.
 */
function buildNeuralTorus(count, rand) {
  const out = new Float32Array(count * 3);
  const knotCount = Math.floor(count * 0.72);
  const ringCount = Math.floor(count * 0.18);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < knotCount) {
      const t = (i / knotCount) * Math.PI * 2;
      const p = 3;
      const q = 5;
      const rMajor = 1.62;
      const rMinor = 0.56;
      const cosQt = Math.cos(q * t);
      const sinQt = Math.sin(q * t);
      const cosPt = Math.cos(p * t);
      const sinPt = Math.sin(p * t);

      const cx = (rMajor + rMinor * cosQt) * cosPt;
      const cy = rMinor * sinQt * 1.35;
      const cz = (rMajor + rMinor * cosQt) * sinPt;

      // Tube thickness jitter
      const tubeA = rand() * Math.PI * 2;
      const tubeR = Math.pow(rand(), 0.6) * 0.16;
      const x = cx + Math.cos(tubeA) * tubeR;
      const y = cy + Math.sin(tubeA) * tubeR;
      const z = cz + Math.sin(tubeA * 1.7) * tubeR;

      const [px, py, pz] = rotatePoint(x, y, z, 0.55, 0.25, -0.2);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else if (i < knotCount + ringCount) {
      const angle = rand() * Math.PI * 2;
      const r = (i % 2 === 0 ? 2.48 : 2.66) + (rand() - 0.5) * 0.04;
      const [px, py, pz] = rotatePoint(
        Math.cos(angle) * r,
        (rand() - 0.5) * 0.04,
        Math.sin(angle) * r,
        0.55,
        0.25,
        -0.2
      );
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      // Central computational spindle & core nodes
      const y = (rand() - 0.5) * 3.2;
      const r = 0.12 + Math.exp(-y * y * 1.6) * 0.34 * rand();
      const a = rand() * Math.PI * 2;
      const [px, py, pz] = rotatePoint(Math.cos(a) * r, y, Math.sin(a) * r, 0.55, 0.25, -0.2);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    }
  }
  return out;
}

/**
 * Scene 4a — XNEON FORGIX: Layered 3D Hexagonal Partition Plates + Octahedral Cage.
 */
function buildForgixMonolith(count, rand) {
  const out = new Float32Array(count * 3);
  const plateCount = Math.floor(count * 0.66);
  const layers = [-1.42, -0.71, 0.0, 0.71, 1.42];
  const layerRadii = [1.18, 1.56, 1.88, 1.56, 1.18];

  // 6 octahedron vertices + 12 edges
  const octVerts = [
    [0, 2.55, 0],
    [0, -2.55, 0],
    [2.35, 0, 0],
    [-2.35, 0, 0],
    [0, 0, 2.35],
    [0, 0, -2.35],
  ];
  const octEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
  ];

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < plateCount) {
      const layerIdx = i % layers.length;
      const yBase = layers[layerIdx];
      const maxR = layerRadii[layerIdx];
      const side = Math.floor(rand() * 6);
      const a0 = (side / 6) * Math.PI * 2;
      const a1 = ((side + 1) / 6) * Math.PI * 2;
      const edgeT = rand();
      const radialScale = i % 3 === 0 ? 0.45 + rand() * 0.55 : 0.96 + (rand() - 0.5) * 0.06;

      const x = (Math.cos(a0) + (Math.cos(a1) - Math.cos(a0)) * edgeT) * maxR * radialScale;
      const z = (Math.sin(a0) + (Math.sin(a1) - Math.sin(a0)) * edgeT) * maxR * radialScale;
      const y = yBase + (rand() - 0.5) * 0.14;

      const [px, py, pz] = rotatePoint(x, y, z, 0.34, 0.48, -0.14);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      const edge = octEdges[(i - plateCount) % octEdges.length];
      const a = octVerts[edge[0]];
      const b = octVerts[edge[1]];
      const [sx, sy, sz] = sampleSegment(a[0], a[1], a[2], b[0], b[1], b[2], rand(), 0.05, rand);
      const [px, py, pz] = rotatePoint(sx, sy, sz, 0.34, 0.48, -0.14);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    }
  }
  return out;
}

/**
 * Scene 4b — KEEVO: Architectural Möbius Ribbon Shell + Floating Workspace Planes.
 */
function buildKeevoVault(count, rand) {
  const out = new Float32Array(count * 3);
  const mobiusCount = Math.floor(count * 0.62);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < mobiusCount) {
      const u = (i / mobiusCount) * Math.PI * 2;
      const v = (rand() - 0.5) * 0.92;
      const r = 1.65;
      const halfU = u * 0.5;
      const x = (r + v * Math.cos(halfU)) * Math.cos(u);
      const z = (r + v * Math.cos(halfU)) * Math.sin(u);
      const y = v * Math.sin(halfU) * 1.45;
      const [px, py, pz] = rotatePoint(x, y, z, 0.62, -0.32, 0.25);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      // Three serene rectangular workspace frame planes orbiting the core
      const planeIdx = i % 3;
      const perim = rand() * 4;
      const side = Math.floor(perim);
      const t = perim - side;
      const w = 1.45;
      const h = 0.95;
      let lx = 0, ly = 0;
      if (side === 0) { lx = -w + t * 2 * w; ly = h; }
      else if (side === 1) { lx = w; ly = h - t * 2 * h; }
      else if (side === 2) { lx = w - t * 2 * w; ly = -h; }
      else { lx = -w; ly = -h + t * 2 * h; }

      const offsets = [
        [0, 0, 0.85, 0.2, 0.35, 0.1],
        [0, 0, -0.85, -0.35, -0.25, 0.15],
        [0, 0, 0.0, 1.15, 0.45, -0.2],
      ][planeIdx];
      const [px, py, pz] = rotatePoint(
        lx + (rand() - 0.5) * 0.04,
        ly + (rand() - 0.5) * 0.04,
        offsets[2] + (rand() - 0.5) * 0.04,
        offsets[3],
        offsets[4],
        offsets[5]
      );
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    }
  }
  return out;
}

/**
 * Scene 4c — KINORA OS: Concentric Microkernel Gyroscopic Shells & Harmonic Wave Disc.
 */
function buildKinoraKernel(count, rand) {
  const out = new Float32Array(count * 3);
  const discCount = Math.floor(count * 0.46);
  const shellCount = Math.floor(count * 0.36);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < discCount) {
      // Harmonic wave disc representing OS scheduler & signal waves
      const r = 0.25 + Math.sqrt(rand()) * 2.25;
      const theta = rand() * Math.PI * 2;
      const waveY = Math.sin(r * 4.2 - theta * 2.0) * 0.24 * Math.exp(-r * 0.18);
      const [px, py, pz] = rotatePoint(
        Math.cos(theta) * r,
        waveY + (rand() - 0.5) * 0.03,
        Math.sin(theta) * r,
        0.48,
        0.2,
        -0.18
      );
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else if (i < discCount + shellCount) {
      // Nested gyroscopic kernel rings
      const ring = i % 3;
      const radius = [0.82, 1.48, 2.28][ring];
      const theta = rand() * Math.PI * 2;
      const tilts = [
        [0.15, 0.2, 0.9],
        [-0.75, 0.45, 0.3],
        [1.1, -0.5, 0.25],
      ][ring];
      const [px, py, pz] = rotatePoint(
        Math.cos(theta) * radius,
        (rand() - 0.5) * 0.04,
        Math.sin(theta) * radius,
        tilts[0],
        tilts[1],
        tilts[2]
      );
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    } else {
      // Dense microkernel core sphere
      const u = rand();
      const v = rand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 0.42 + (rand() - 0.5) * 0.12;
      out[idx] = r * Math.sin(phi) * Math.cos(theta);
      out[idx + 1] = r * Math.cos(phi);
      out[idx + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
  }
  return out;
}

/**
 * Scene 5 — Final Assembly: Complete official XNEON logo sampled directly from
 * the official attached brand asset (512:108 aspect preserved) plus a subtle
 * crimson orbital ring framing the assembled mark.
 */
function buildXneonEmblem(count, rand) {
  const out = new Float32Array(count * 3);
  const logoCount = Math.floor(count * 0.86);
  const numRefPoints = XNEON_LOGO_POINTS.length / 3;

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < logoCount) {
      const refIdx = (i % numRefPoints) * 3;
      const baseX = XNEON_LOGO_POINTS[refIdx];
      const baseY = XNEON_LOGO_POINTS[refIdx + 1];
      const isEdge = XNEON_LOGO_POINTS[refIdx + 2] > 0.5;

      const jitterXY = isEdge ? 0.008 : 0.022;
      out[idx] = baseX + (rand() - 0.5) * jitterXY;
      out[idx + 1] = baseY + (rand() - 0.5) * jitterXY;
      out[idx + 2] = (rand() - 0.5) * (isEdge ? 0.10 : 0.18);
    } else {
      // Subtle crimson orbital halo around the complete official XNEON logo
      const ringBand = i % 2;
      const angle = rand() * Math.PI * 2;
      const rx = (ringBand === 0 ? 3.16 : 3.34) + (rand() - 0.5) * 0.05;
      const ry = (ringBand === 0 ? 1.18 : 1.32) + (rand() - 0.5) * 0.04;
      const tilt = ringBand === 0 ? 0.08 : -0.10;
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry;
      const z = Math.sin(angle * 2.0) * 0.22 + (rand() - 0.5) * 0.08;

      const [px, py, pz] = rotatePoint(x, y, z, 0.14, 0.0, tilt);
      out[idx] = px;
      out[idx + 1] = py;
      out[idx + 2] = pz;
    }
  }
  return out;
}

/**
 * Permutes particle assignments across formations using a seeded Fisher-Yates
 * index map so particles stream dynamically from all regions into new shapes.
 */
function shuffleFormation(src, seed) {
  const rand = createRng(seed);
  const count = src.length / 3;
  const indices = new Uint32Array(count);
  for (let i = 0; i < count; i++) indices[i] = i;
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  const out = new Float32Array(src.length);
  for (let i = 0; i < count; i++) {
    const s = indices[i] * 3;
    const d = i * 3;
    out[d] = src[s];
    out[d + 1] = src[s + 1];
    out[d + 2] = src[s + 2];
  }
  return out;
}

export function buildAllFormations(count) {
  const rand = createRng(20261226);

  const pos0 = buildDigitalSphere(count, rand);
  const pos1 = shuffleFormation(buildDisassemblyField(count, rand), 101);
  const pos2 = shuffleFormation(buildNeuralTorus(count, rand), 202);
  const pos3 = shuffleFormation(buildForgixMonolith(count, rand), 303);
  const pos4 = shuffleFormation(buildKeevoVault(count, rand), 404);
  const pos5 = shuffleFormation(buildKinoraKernel(count, rand), 505);
  const pos6 = shuffleFormation(buildXneonEmblem(count, rand), 606);

  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const idx = i * 4;
    seeds[idx] = rand();     // stagger / phase
    seeds[idx + 1] = rand(); // particle size variance
    seeds[idx + 2] = rand(); // depth / color bias
    seeds[idx + 3] = rand(); // highlight node tier
  }

  return { pos0, pos1, pos2, pos3, pos4, pos5, pos6, seeds };
}

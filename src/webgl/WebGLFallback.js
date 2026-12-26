/**
 * Graceful 2D Canvas scroll-reactive particle fallback used only when WebGL
 * is unavailable or disabled on restricted browsers.
 */
export class WebGLFallback {
  constructor(canvas, profile) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.profile = profile;
    this.disposed = false;
    this.count = Math.min(480, Math.floor(profile.particleCount * 0.06));
    this.particles = Array.from({ length: this.count }, (_, i) => {
      const a = (i / this.count) * Math.PI * 2;
      const r = 0.25 + ((i * 7919) % 1000) / 1000 * 0.75;
      return {
        angle: a,
        radius: r,
        phase: ((i * 3571) % 1000) / 1000 * Math.PI * 2,
        size: 1.1 + ((i * 104729) % 100) / 100 * 1.9,
      };
    });
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    if (!this.ctx || this.disposed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render({ elapsedSec, scrollProgress, stage }) {
    if (!this.ctx || this.disposed) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const baseR = Math.min(w, h) * 0.28;

    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, w, h);

    // Subtle radial crimson illumination
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 1.8);
    grad.addColorStop(0, 'rgba(180, 14, 42, 0.22)');
    grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const disperse = Math.sin(Math.min(1, Math.max(0, stage)) * Math.PI * 0.5);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const theta = p.angle + scrollProgress * Math.PI * 2 + elapsedSec * 0.15;
      const spread = 1 + disperse * 1.65;
      const px = cx + Math.cos(theta) * baseR * p.radius * spread;
      const py = cy + Math.sin(theta * (1 + Math.floor(stage) * 0.12) + p.phase) * baseR * p.radius * spread * 0.85;

      ctx.fillStyle = p.size > 2.4 ? 'rgba(255, 220, 226, 0.78)' : 'rgba(220, 20, 60, 0.65)';
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  dispose() {
    this.disposed = true;
  }
}

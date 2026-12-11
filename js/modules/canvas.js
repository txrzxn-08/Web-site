/**
 * txrzxn.site — Canvas Engine
 * High-performance WebGL-like 2D rendering with quality scaling,
 * reduced-motion respect, visibility pause, and visual upgrades.
 */

import { ME, QUALITY, REDUCED_MOTION_KEYS } from '../config.js';

const $ = (id) => document.getElementById(id);
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const prefersDark = () => matchMedia('(prefers-color-scheme: dark)').matches;

class CanvasEngine {
  constructor() {
    this.canvas = $('fx');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d', { alpha: false, desynchronized: true });
    this.rafId = null;
    this.lastTime = 0;
    this.ema = 16.67;
    this.lowPerf = false;
    this.hidden = false;
    this.quality = 'high';
    this.boost = 0;
    this.spd = 1;
    this.spin = 0;
    this.gridOff = 0;
    this.vx = 0;
    this.vy = 0;
    this.tx = 0;
    this.ty = 0;
    this.light = false;
    this.DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    this.W = 0;
    this.H = 0;
    this.hz = 0;
    this.vpx = 0;
    this.R = 0;
    this.gx = 0;
    this.gy = 0;
    this.calm = prefersReduced() ? 0.4 : 1;
    this.stars = [];
    this.cubes = [];
    this.colors = { C: '', C2: '', C3: '' };
    this.gradients = { sky: null, floor: null, globeHalo: null, globeBody: null, horizon: null };
    this.bootDone = false;

    this.init();
  }

  init() {
    this.detectQuality();
    this.generateStars();
    this.generateCubes();
    this.bindEvents();
    this.resize();
    this.tick(performance.now());
  }

  detectQuality() {
    // Heuristic: low-end if < 4 cores, < 4GB RAM (navigator.deviceMemory), or mobile
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const mobile = /Mobi|Android/i.test(navigator.userAgent);
    if (mobile || cores < 4 || mem < 4) this.quality = 'low';
    else if (cores < 8 || mem < 8) this.quality = 'medium';
    // Respect saved preference
    const saved = localStorage.getItem('txrzxn_quality');
    if (saved && ['high', 'medium', 'low'].includes(saved)) this.quality = saved;
  }

  generateStars() {
    const q = QUALITY[this.quality];
    this.stars = Array.from({ length: q.stars }, () => ({
      x: Math.random(),
      y: Math.random() * 0.6,
      s: 1 + Math.random() * 2.4,
      p: Math.random() * Math.PI * 2,
      v: 0.0008 + Math.random() * 0.0016,
      hue: 180 + Math.random() * 60 // cyan to blue range
    }));
  }

  generateCubes() {
    const q = QUALITY[this.quality];
    const positions = [
      [0.1, 0.3], [0.88, 0.2], [0.18, 0.7], [0.82, 0.62],
      [0.35, 0.15], [0.65, 0.85]
    ].slice(0, q.cubes);
    this.cubes = positions.map(([x, y], i) => ({
      x, y,
      s: 18 + i * 4,
      a: Math.random() * Math.PI * 2,
      b: Math.random() * Math.PI * 2,
      va: 0.0004 + Math.random() * 0.0006,
      vb: 0.0006 + Math.random() * 0.0006,
      ph: Math.random() * Math.PI * 2
    }));
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });
    window.addEventListener('pointermove', (e) => {
      this.tx = (e.clientX / this.W - 0.5) * 2;
      this.ty = (e.clientY / this.H - 0.5) * 2;
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#term, #adm, a, button, input')) this.boost = 1;
    }, { passive: true });
    window.addEventListener('pointerup', () => { this.boost = 0; }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      this.hidden = document.hidden;
      if (!this.hidden) this.lastTime = performance.now(); // reset delta
    });

    // Quality toggle via console for debugging
    window.__txrzxn_setQuality = (q) => {
      if (QUALITY[q]) {
        this.quality = q;
        localStorage.setItem('txrzxn_quality', q);
        this.generateStars();
        this.generateCubes();
        console.log(`[txrzxn] Quality set to ${q}`);
      }
    };

    // Reduced motion changes
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.calm = e.matches ? 0.4 : 1;
    });
  }

  resize() {
    this.W = innerWidth;
    this.H = innerHeight;
    this.canvas.width = this.W * this.DPR;
    this.canvas.height = this.H * this.DPR;
    this.ctx.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);

    this.hz = this.H * 0.62;
    this.vpx = this.W / 2;
    this.R = Math.min(this.W, this.H) * 0.2;
    this.gx = this.W / 2;
    this.gy = this.hz - this.R * 0.4;

    this.rebuildGradients();
  }

  rebuildGradients() {
    const lt = this.light;
    const C = lt ? '30,70,170' : '150,225,255';
    const C2 = lt ? '14,143,150' : '25,211,218';
    const C3 = lt ? '90,70,210' : '143,123,255';
    this.colors = { C, C2, C3 };

    // Sky gradient
    const sky = this.ctx.createLinearGradient(0, 0, 0, this.hz);
    if (lt) {
      sky.addColorStop(0, '#bcd8ff');
      sky.addColorStop(0.7, '#e3eeff');
      sky.addColorStop(1, '#ffffff');
    } else {
      sky.addColorStop(0, '#03071a');
      sky.addColorStop(0.65, '#0a1a52');
      sky.addColorStop(1, '#1d55c8');
    }
    this.gradients.sky = sky;

    // Floor gradient
    const floor = this.ctx.createLinearGradient(0, this.hz, 0, this.H);
    if (lt) {
      floor.addColorStop(0, '#f3f8ff');
      floor.addColorStop(1, '#c9d9f5');
    } else {
      floor.addColorStop(0, '#0a1e50');
      floor.addColorStop(1, '#020512');
    }
    this.gradients.floor = floor;

    // Globe halo
    const halo = this.ctx.createRadialGradient(this.gx, this.gy, this.R * 0.8, this.gx, this.gy, this.R * 2.4);
    halo.addColorStop(0, `rgba(${C2},${lt ? 0.25 : 0.35})`);
    halo.addColorStop(1, `rgba(${C2},0)`);
    this.gradients.globeHalo = halo;

    // Globe body
    const body = this.ctx.createRadialGradient(this.gx - this.R * 0.4, this.gy - this.R * 0.45, this.R * 0.1, this.gx, this.gy, this.R);
    if (lt) {
      body.addColorStop(0, 'rgba(255,255,255,0.95)');
      body.addColorStop(0.6, 'rgba(130,170,255,0.35)');
      body.addColorStop(1, 'rgba(40,80,200,0.25)');
    } else {
      body.addColorStop(0, 'rgba(230,248,255,0.75)');
      body.addColorStop(0.45, 'rgba(70,140,255,0.28)');
      body.addColorStop(1, 'rgba(10,30,110,0.15)');
    }
    this.gradients.globeBody = body;

    // Horizon glow
    const horizon = this.ctx.createLinearGradient(0, this.hz - 60, 0, this.hz + 20);
    horizon.addColorStop(0, `rgba(${C2},0)`);
    horizon.addColorStop(0.75, `rgba(${C2},${lt ? 0.35 : 0.55})`);
    horizon.addColorStop(1, `rgba(${C2},0)`);
    this.gradients.horizon = horizon;
  }

  setTheme(white) {
    this.light = white || prefersDark() === false;
    this.rebuildGradients();
  }

  tick(t) {
    if (!this.canvas || !this.ctx) return;
    if (this.hidden) {
      this.rafId = requestAnimationFrame((t) => this.tick(t));
      return;
    }

    const dt0 = Math.min(50, t - this.lastTime || 16.67);
    this.lastTime = t;
    this.ema = this.ema * 0.95 + dt0 * 0.05;

    // Auto-downgrade after 4s if struggling
    if (!this.lowPerf && t > 4000 && this.ema > 28) {
      this.lowPerf = true;
      this.DPR = 1;
      this.resize();
      console.log('[txrzxn] Auto-downgraded to low perf mode');
    }

    const dt = dt0 * this.calm;
    this.vx += (this.tx - this.vx) * 0.04;
    this.vy += (this.ty - this.vy) * 0.04;
    this.spd += ((1 + this.boost * 5) - this.spd) * 0.08;
    this.spin += dt * 0.00035 * this.spd;
    this.gridOff = (this.gridOff + dt * 0.00022 * this.spd) % 1;

    // Update derived positions with parallax
    this.gx = this.W / 2 + this.vx * this.W * 0.03;
    this.gy = this.hz - this.R * 0.4 + this.vy * 10;

    this.render(dt);
    this.rafId = requestAnimationFrame((t) => this.tick(t));
  }

  render(dt) {
    const { ctx, W, H, hz, vpx, R, gx, gy, colors, gradients, cubes, stars } = this;
    const { C, C2, C3 } = colors;
    const lt = this.light;
    const q = QUALITY[this.quality];

    // Clear
    ctx.fillStyle = lt ? '#ffffff' : '#03071a';
    ctx.fillRect(0, 0, W, H);

    // Sky
    ctx.fillStyle = gradients.sky;
    ctx.fillRect(0, 0, W, hz);

    // Floor
    ctx.fillStyle = gradients.floor;
    ctx.fillRect(0, hz, W, H - hz);

    // Twinkling stars (CSS custom properties for color animation)
    if (!prefersReduced()) {
      for (let i = 0; i < stars.length; i += this.lowPerf ? 2 : 1) {
        const s = stars[i];
        const x = s.x * W;
        const y = s.y * hz;
        const l = s.s * 2.5;
        const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.v + s.p));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `hsl(${s.hue}, 80%, 60%)`;
        ctx.fillRect(x - l, y, l * 2, 1);
        ctx.fillRect(x, y - l, 1, l * 2);
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      ctx.globalAlpha = 1;
    }

    // Globe halo
    ctx.fillStyle = gradients.globeHalo;
    ctx.fillRect(gx - R * 2.4, gy - R * 2.4, R * 4.8, R * 4.8);

    // Globe body
    ctx.fillStyle = gradients.globeBody;
    ctx.beginPath();
    ctx.arc(gx, gy, R, 0, Math.PI * 2);
    ctx.fill();

    // Wireframe globe
    if (!prefersReduced()) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${C},0.55)`;
      ctx.beginPath();
      ctx.arc(gx, gy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Longitudes
      for (let i = 0; i < 6; i++) {
        const rx = Math.abs(Math.cos(this.spin + i * Math.PI / 6)) * R;
        ctx.beginPath();
        ctx.ellipse(gx, gy, Math.max(rx, 0.5), R, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Latitudes
      for (let j = -2; j <= 2; j++) {
        const dy = j * R * 0.32;
        const rx = Math.sqrt(Math.max(0, R * R - dy * dy));
        ctx.beginPath();
        ctx.ellipse(gx, gy + dy, rx, rx * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Orbit rings with satellites
    if (!prefersReduced()) {
      for (let n = 0; n < q.orbits; n++) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(n ? 0.5 : -0.35);
        const ox = R * (1.6 + n * 0.25);
        const oy = R * (0.36 + n * 0.08);
        ctx.strokeStyle = `rgba(${n ? C3 : C2},0.65)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, ox, oy, 0, 0, Math.PI * 2);
        ctx.stroke();
        const a = this.spin * (n ? -2.2 : 2.6) + n * 2;
        ctx.fillStyle = lt ? 'rgb(20,60,160)' : '#fff';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * ox, Math.sin(a) * oy, q.satelliteSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Horizon glow
    ctx.fillStyle = gradients.horizon;
    ctx.fillRect(0, hz - 60, W, 80);

    // Perspective grid floor
    if (!prefersReduced()) {
      ctx.lineWidth = 1;
      for (let kk = 0; kk < q.gridLines; kk++) {
        const p = (kk + this.gridOff) / q.gridLines;
        const y = hz + (H - hz) * Math.pow(p, 2.3);
        ctx.strokeStyle = `rgba(${C2},${0.15 + 0.6 * p})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      // Radial lines
      ctx.strokeStyle = `rgba(${C2},${lt ? 0.5 : 0.55})`;
      ctx.beginPath();
      for (let i = -16; i <= 16; i++) {
        ctx.moveTo(vpx, hz);
        ctx.lineTo(vpx + i * W * 0.12, H);
      }
      ctx.stroke();
    }

    // Floating wireframe cubes
    if (!prefersReduced() && !this.lowPerf) {
      const CV = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
      const CE = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      for (const c of cubes) {
        c.a += dt * c.va * this.spd;
        c.b += dt * c.vb * this.spd;
        const ox = c.x * W + this.vx * 18 * (c.s / 20);
        const oy = c.y * hz + Math.sin(performance.now() * 0.0008 + c.ph) * 10;
        const ca = Math.cos(c.a), sa = Math.sin(c.a);
        const cb = Math.cos(c.b), sb = Math.sin(c.b);
        const P = CV.map(v => {
          const y = v[1] * ca - v[2] * sa;
          const z = v[1] * sa + v[2] * ca;
          const x2 = v[0] * cb + z * sb;
          return [ox + x2 * c.s, oy + y * c.s];
        });
        ctx.strokeStyle = `rgba(${c.s > 25 ? C3 : C},0.7)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const e of CE) {
          ctx.moveTo(P[e[0]][0], P[e[0]][1]);
          ctx.lineTo(P[e[1]][0], P[e[1]][1]);
        }
        ctx.stroke();
      }
    }

    // Scanline overlay (subtle, CSS-driven preferred)
    if (!lt && !prefersReduced()) {
      ctx.fillStyle = 'rgba(0,0,0,0.03)';
      for (let y = 0; y < H; y += 3) {
        ctx.fillRect(0, y, W, 1);
      }
    }
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this.hidden);
  }
}

// Auto-init when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { window.canvasEngine = new CanvasEngine(); });
} else {
  window.canvasEngine = new CanvasEngine();
}

export { CanvasEngine };
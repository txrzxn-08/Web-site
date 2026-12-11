/**
 * txrzxn.site — Visual Effects Module
 * Magnetic links, name scramble, reticle cursor, warp boost.
 */

import { ME } from '../config.js';

const $ = (id) => document.getElementById(id);
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const prefersHover = () => matchMedia('(hover: hover)').matches;

export class VisualFX {
  constructor() {
    this.reticle = $('#ret');
    this.nameEl = $('#name');
    this.boost = 0;
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.setupMagneticLinks();
        this.setupReticle();
        this.setupWarpBoost();
        this.setupNameScramble();
      }, { once: true });
    } else {
      this.setupMagneticLinks();
      this.setupReticle();
      this.setupWarpBoost();
      this.setupNameScramble();
    }
  }

  setupMagneticLinks() {
    if (prefersReduced() || !prefersHover()) return;
    document.querySelectorAll('.links a').forEach(a => {
      a.addEventListener('pointermove', (e) => {
        const r = a.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.3;
        a.style.transform = `translate(${dx}px, ${dy}px)`;
      }, { passive: true });
      a.addEventListener('pointerleave', () => { a.style.transform = ''; });
    });
  }

  setupReticle() {
    if (!this.reticle) return;
    if (prefersReduced()) { this.reticle.style.display = 'none'; return; }
    document.addEventListener('pointermove', (e) => {
      this.reticle.style.transform = `translate(${e.clientX}px, ${e.clientY}px) rotate(45deg)`;
      this.reticle.classList.toggle('big', !!e.target.closest('a, button'));
    }, { passive: true });
  }

  setupWarpBoost() {
    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#term, #adm, a, button, input')) this.boost = 1;
    }, { passive: true });
    document.addEventListener('pointerup', () => { this.boost = 0; }, { passive: true });
  }

  setupNameScramble() {
    window.scrambleName = (finalText) => this.scramble(this.nameEl, finalText);
    // Initial scramble
    if (this.nameEl) this.scramble(this.nameEl, ME.name);
  }

  scramble(el, finalText) {
    if (prefersReduced()) { el.textContent = finalText; el.dataset.t = finalText; return; }
    clearInterval(el._scrambleId);
    const chars = '01<>/|#$%&*+=?';
    const n = finalText.length;
    let frame = 0;
    el._scrambleId = setInterval(() => {
      let s = '';
      for (let i = 0; i < n; i++) {
        s += i < frame / 2 ? finalText[i] : chars[Math.random() * chars.length | 0];
      }
      el.textContent = s;
      el.dataset.t = s;
      if (++frame > n * 2) {
        clearInterval(el._scrambleId);
        el.textContent = finalText;
        el.dataset.t = finalText;
      }
    }, 40);
  }

  getBoost() {
    return this.boost;
  }
}
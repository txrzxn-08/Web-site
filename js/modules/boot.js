/**
 * txrzxn.site — Boot Sequence Module
 * Runs once per session (sessionStorage), shows animated terminal boot.
 */

import { ME } from '../config.js';

const $ = (id) => document.getElementById(id);

export class BootSequence {
  constructor() {
    this.boot = $('#boot');
    this.pre = this.boot?.querySelector('pre');
    this.done = false;
    this.init();
  }

  init() {
    if (!this.boot || !this.pre) return;

    // Check if already seen this session
    let seen = false;
    try { seen = sessionStorage.getItem('txrzxn_boot'); } catch (e) {}

    if (seen) {
      this.boot.remove();
      return;
    }

    try { sessionStorage.setItem('txrzxn_boot', '1'); } catch (e) {}

    this.run();
  }

  run() {
    const lines = [
      '> init ' + ME.name + '.net',
      '> resolving dns ........ ok',
      '> tcp handshake ...... ok',
      '> tunnel .............. up',
      '> access granted'
    ];
    let i = 0;
    const end = () => {
      if (this.done) return;
      this.done = true;
      clearInterval(this.interval);
      this.boot.classList.add('hide');
      setTimeout(() => this.boot.remove(), 600);
      // Trigger name scramble
      if (window.scrambleName) window.scrambleName(ME.name);
    };

    this.interval = setInterval(() => {
      if (i < lines.length) {
        this.pre.textContent += (i ? '\n' : '') + lines[i++];
      } else {
        clearInterval(this.interval);
        setTimeout(end, 450);
      }
    }, 300);

    // Allow skip on click or key
    this.boot.addEventListener('pointerdown', end, { once: true });
    document.addEventListener('keydown', end, { once: true });
  }
}
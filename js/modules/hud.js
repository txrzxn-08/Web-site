/**
 * txrzxn.site — Connection HUD Module
 * Shows network info in a corner overlay.
 */

const $ = (id) => document.getElementById(id);

export class HUD {
  constructor() {
    this.hud = $('#hud');
    this.t0 = Date.now();
    this.interval = null;
    this.init();
  }

  init() {
    if (!this.hud) return;
    this.update();
    this.interval = setInterval(() => this.update(), 1000);
  }

  update() {
    if (!this.hud) return;
    const c = navigator.connection || {};
    const u = Math.floor((Date.now() - this.t0) / 1000);
    const lines = [
      '// your connection',
      'net    ' + (navigator.onLine ? 'online' : 'offline'),
      'type   ' + (c.effectiveType || 'n/a'),
      'rtt    ' + (c.rtt != null ? c.rtt + ' ms' : 'n/a'),
      'down   ' + (c.downlink != null ? c.downlink + ' Mbps' : 'n/a'),
      'uptime ' + String(Math.floor(u / 60)).padStart(2, '0') + ':' + String(u % 60).padStart(2, '0')
    ];
    this.hud.textContent = lines.join('\n');
  }

  destroy() {
    clearInterval(this.interval);
  }
}
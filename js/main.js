/**
 * txrzxn.site — Main Entry Point
 * Initializes all modules and coordinates cross-module communication.
 */

import { ME } from './config.js';
import { I18n } from './modules/i18n.js';
import { Terminal } from './modules/terminal.js';
import { Admin } from './modules/admin.js';
import { DiscordStatus } from './modules/discord.js';
import { HUD } from './modules/hud.js';
import { BootSequence } from './modules/boot.js';
import { VisualFX } from './modules/fx.js';
// CanvasEngine auto-inits from canvas.js

// Global references for cross-module access
window.i18n = null;
window.terminal = null;
window.admin = null;
window.discord = null;
window.hud = null;
window.visualFX = null;

function init() {
  // Initialize i18n first (others depend on it)
  window.i18n = new I18n();
  window.i18n.ready();

  // Initialize other modules
  window.terminal = new Terminal(window.i18n);
  window.admin = new Admin(window.i18n);
  window.discord = new DiscordStatus(window.i18n);
  window.hud = new HUD();
  window.visualFX = new VisualFX();
  new BootSequence();

  // Render links
  renderLinks();

  // Handle status events from terminal
  window.addEventListener('txrzxn:status', (e) => {
    if (e.detail?.status) {
      window.i18n.renderStatus({ s: e.detail.status, a: '' });
    }
  });

  // Theme persistence
  const savedTheme = localStorage.getItem('txrzxn_theme');
  if (savedTheme) {
    if (savedTheme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = savedTheme;
  }

  // Canvas theme sync on theme change
  const observer = new MutationObserver(() => {
    const isWhite = document.documentElement.dataset.theme === 'white';
    if (window.canvasEngine) window.canvasEngine.setTheme(isWhite);
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  console.log('%ctxrzxn.site loaded', 'color: #19d3da; font-weight: 700; font-size: 14px');
  console.log('commands: help, whoami, neofetch, links, ping, lang, warp, status, clear, exit, history, theme, quality, about');
}

function renderLinks() {
  const linksEl = document.getElementById('links');
  if (!linksEl) return;
  linksEl.innerHTML = ME.links.map(([name, handle, url]) =>
    `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}<small>${handle}</small></a></li>`
  ).join('');
}

// Initialize on DOM ready - ALWAYS wait for DOMContentLoaded to ensure all elements exist
document.addEventListener('DOMContentLoaded', init, { once: true });

// Export for debugging
export { init };
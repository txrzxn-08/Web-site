/**
 * txrzxn.site — Terminal Module
 * Full-featured mini terminal with history persistence, tab completion,
 * Ctrl+C handling, and accessibility.
 */

import { ME, T } from '../config.js';

const $ = (id) => document.getElementById(id);

export class Terminal {
  constructor(i18n) {
    this.i18n = i18n;
    this.term = $('#term');
    this.tout = $('#tout');
    this.tin = $('#tin');
    this.history = [];
    this.histIndex = 0;
    this.completions = [];
    this.completionIndex = -1;
    this.lastInput = '';
    this.open = false;
    this.init();
  }

  init() {
    this.loadHistory();
    // Wait for DOM if needed
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.bindEvents();
        this.renderPrompt();
      }, { once: true });
    } else {
      this.bindEvents();
      this.renderPrompt();
    }
  }

  loadHistory() {
    try {
      const saved = localStorage.getItem('txrzxn_term_history');
      if (saved) this.history = JSON.parse(saved).slice(-100);
    } catch (e) { /* ignore */ }
  }

  saveHistory() {
    try {
      localStorage.setItem('txrzxn_term_history', JSON.stringify(this.history.slice(-100)));
    } catch (e) { /* ignore */ }
  }

  bindEvents() {
    const tbtn = $('#tbtn');
    if (tbtn) tbtn.addEventListener('click', () => this.toggle(!this.open));

    // Toggle via backtick (when not in admin dialog)
    document.addEventListener('keydown', (e) => {
      if (e.key === '`' && !e.target.closest('#adm, input, textarea')) {
        e.preventDefault();
        this.toggle(!this.open);
      } else if (e.key === 'Escape' && this.open) {
        this.toggle(false);
      }
    });

    // Input handling (defensive)
    if (this.tin) {
      this.tin.addEventListener('keydown', (e) => this.onKeyDown(e));
      this.tin.addEventListener('input', () => this.onInput());
    }
    if (this.term) {
      this.term.addEventListener('transitionend', () => {
        if (this.open) this.tin?.focus();
      });
    }
  }

  toggle(open) {
    this.open = open;
    this.term.classList.toggle('open', open);
    this.term.setAttribute('aria-hidden', !open);
    if (open) {
      this.tin.focus();
      if (!this.tout.childElementCount) this.out('type help to see commands.');
      this.renderPrompt();
    }
  }

  onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = this.tin.value.trim();
      this.tin.value = '';
      if (!val) { this.renderPrompt(); return; }
      this.execute(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.histIndex > 0) {
        this.histIndex--;
        this.tin.value = this.history[this.histIndex] || '';
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.histIndex < this.history.length) {
        this.histIndex++;
        this.tin.value = this.history[this.histIndex] || '';
      } else {
        this.tin.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this.handleTab();
    } else if (e.key === 'Escape') {
      this.toggle(false);
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      this.out('^C', 'u');
      this.renderPrompt();
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      this.clear();
    }
  }

  onInput() {
    // Reset completion on new input
    if (this.tin.value !== this.lastInput) {
      this.completions = [];
      this.completionIndex = -1;
      this.lastInput = this.tin.value;
    }
  }

  handleTab() {
    const val = this.tin.value.trim().toLowerCase();
    const parts = val.split(' ').filter(Boolean);

    if (this.completions.length === 0) {
      // Generate completions
      const cmd = parts[0] || '';
      const cmds = Object.keys(this.CMD);
      this.completions = cmds.filter(c => c.startsWith(cmd));
      if (parts.length > 1) {
        // Subcommand completions could go here
      }
      this.completionIndex = -1;
    }

    if (this.completions.length > 0) {
      this.completionIndex = (this.completionIndex + 1) % this.completions.length;
      const base = parts.slice(0, -1).join(' ') + (parts.length > 1 ? ' ' : '');
      this.tin.value = base + this.completions[this.completionIndex];
      this.lastInput = this.tin.value;
    }
  }

  execute(input) {
    this.out('$ ' + input, 'u');
    this.history.push(input);
    this.histIndex = this.history.length;
    this.saveHistory();

    const parts = input.split(' ').filter(Boolean);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const fn = this.CMD[cmd];

    if (fn) {
      try {
        const result = fn(args, this);
        if (result !== undefined && result !== '') this.out(result);
      } catch (err) {
        this.out('error: ' + err.message);
      }
    } else {
      this.out('command not found: ' + cmd + ' (try help)');
    }
    this.renderPrompt();
  }

  renderPrompt() {
    this.lastInput = '';
    this.completions = [];
    this.completionIndex = -1;
  }

  out(text, cls = '') {
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.textContent = text;
    this.tout.appendChild(div);
    this.tout.scrollTop = this.tout.scrollHeight;
  }

  clear() {
    this.tout.textContent = '';
    this.out('type help to see commands.');
  }

  // Command definitions
  CMD = {
    help: () => `commands:
  help              show this help
  whoami            show user info
  neofetch          system info
  links             list all links
  ping <host>       simulate ping
  lang <code>       set language (en|es|fr|ca|ar)
  warp              engage warp drive
  status <state>    preview status (online|idle|dnd|offline)
  clear             clear terminal
  exit              close terminal
  history           show command history
  theme <dark|light|auto>  set theme
  quality <high|med|low>   canvas quality
  about             about this site`,

    whoami: () => `${ME.name} - ${T[this.i18n.lang].role}`,

    neofetch: () => [
      `user    ${ME.name}`,
      `role    ${T[this.i18n.lang].role}`,
      `lang    ${this.i18n.lang}`,
      `screen  ${innerWidth}x${innerHeight}`,
      `locale  ${navigator.language}`,
      `ua      ${navigator.userAgent.slice(0, 60)}...`
    ].join('\n'),

    links: () => ME.links.map(l => l[0].padEnd(12) + l[2]).join('\n'),

    ping: (args) => {
      const host = args[0] || 'localhost';
      return [1, 2, 3, 4].map(i =>
        `64 bytes from ${host}: icmp_seq=${i} time=${(8 + Math.random() * 20).toFixed(1)} ms`
      ).join('\n') + '\n(simulated)';
    },

    lang: (args) => {
      if (args[0] && T[args[0]]) {
        this.i18n.setLang(args[0]);
        return 'language set to ' + args[0];
      }
      return 'usage: lang en|es|fr|ca|ar';
    },

    warp: () => {
      if (window.canvasEngine) window.canvasEngine.boost = 1;
      setTimeout(() => { if (window.canvasEngine) window.canvasEngine.boost = 0; }, 2500);
      return 'engaging warp drive...';
    },

    status: (args) => {
      const s = args[0];
      if (['online', 'idle', 'dnd', 'offline'].includes(s)) {
        // This will be handled by main.js status manager
        window.dispatchEvent(new CustomEvent('txrzxn:status', { detail: { status: s } }));
        return 'preview: ' + s + ' (resets at next status check)';
      }
      return 'usage: status online|idle|dnd|offline';
    },

    clear: () => { this.clear(); return ''; },

    exit: () => { this.toggle(false); return ''; },

    history: () => this.history.slice(-20).map((c, i) => `  ${this.history.length - 19 + i}  ${c}`).join('\n') || 'no history',

    theme: (args) => {
      const t = args[0];
      if (['dark', 'light', 'auto'].includes(t)) {
        if (t === 'auto') document.documentElement.removeAttribute('data-theme');
        else document.documentElement.dataset.theme = t;
        localStorage.setItem('txrzxn_theme', t);
        if (window.canvasEngine) window.canvasEngine.setTheme(t === 'light' || (t === 'auto' && !matchMedia('(prefers-color-scheme: dark)').matches));
        return 'theme set to ' + t;
      }
      return 'usage: theme dark|light|auto';
    },

    quality: (args) => {
      const q = args[0];
      if (['high', 'med', 'medium', 'low'].includes(q)) {
        const norm = q === 'med' ? 'medium' : q;
        if (window.__txrzxn_setQuality) window.__txrzxn_setQuality(norm);
        return 'quality set to ' + norm;
      }
      return 'usage: quality high|med|low';
    },

    about: () => `txrzxn.site — personal cyber/Y2K portal
built with vanilla JS, CSS custom properties, canvas 2D
no frameworks, no build step, ~15KB gzipped
source: github.com/txrzxn-08/txrzxn.site`
  };
}
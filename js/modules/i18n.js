/**
 * txrzxn.site — Internationalization Module
 * Handles language switching, persistence, RTL, and live text updates.
 */

import { ME, T, P, REDUCED_MOTION_KEYS } from '../config.js';

const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

export class I18n {
  constructor() {
    this.lang = 'en';
    this.t = T.en;
    this.twTimer = null;
    this.twIndex = 0;
    this.twChar = 0;
    this.twDeleting = false;
    // Don't init immediately - wait for ready()
  }

  ready() {
    console.log('[i18n] ready() called');
    // Load saved language
    try {
      const saved = localStorage.getItem('txrzxn_lang');
      if (saved && T[saved]) this.lang = saved;
    } catch (e) {
      console.warn('[i18n] localStorage unavailable:', e);
    }

    this.t = T[this.lang];
    this.startTyping();
    this.startClock();

    // Populate language buttons and apply translations after DOM is fully ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.populateLanguageButtons();
        this.apply();
      }, { once: true });
    } else {
      this.populateLanguageButtons();
      this.apply();
    }

    // Bind language buttons
    this.bindLanguageButtons();
  }

  populateLanguageButtons() {
    const langsEl = document.getElementById('langs');
    if (langsEl && !langsEl.querySelector('button')) {
      const html = Object.keys(T).map(k =>
        `<button type="button" data-l="${k}" lang="${k}">${T[k].n}</button>`
      ).join('');
      langsEl.innerHTML = html;
    }
    // Update aria-pressed and aria-label
    if (langsEl) {
      document.querySelectorAll('#langs button').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.l === this.lang);
      });
      langsEl.setAttribute('aria-label', this.t.lang);
    }
  }

  apply() {
    const t = this.t;
    const isRTL = this.lang === 'ar';

    // Document lang/dir (always safe)
    document.documentElement.lang = this.lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';

    // Translate all [data-i18n] elements (defensive)
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (t[key]) el.textContent = t[key];
    });

    // Language buttons - populate and update
    const langsEl = $('#langs');
    if (langsEl) {
      if (!langsEl.querySelector('button')) {
        const html = Object.keys(T).map(k =>
          `<button type="button" data-l="${k}" lang="${k}">${T[k].n}</button>`
        ).join('');
        langsEl.innerHTML = html;
      }
      // Update aria-pressed
      $$('#langs button').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.l === this.lang);
      });
      langsEl.setAttribute('aria-label', t.lang);
    }

    // Footer (defensive)
    const footEl = $('foot');
    if (footEl) footEl.textContent = `© ${new Date().getFullYear()} ${ME.name}${ME.site ? ` · ${ME.site}` : ''}`;

    // Ticker text (defensive)
    const tkEl = $('tk');
    if (tkEl) {
      const seg = `${ME.name}  //  ${t.role}  //  `;
      tkEl.textContent = seg.repeat(8);
    }

    // Role brackets (defensive)
    const roleEl = $$('.role')[0];
    if (roleEl) roleEl.textContent = t.role;

    // Status text
    this.renderStatus();
  }

  bindLanguageButtons() {
    const langsEl = $('#langs');
    if (!langsEl) return;
    langsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) this.setLang(btn.dataset.l);
    });
  }

  setLang(lang) {
    if (!T[lang] || lang === this.lang) return;
    this.lang = lang;
    this.t = T[lang];
    try {
      localStorage.setItem('txrzxn_lang', lang);
    } catch (e) {
      console.warn('[i18n] localStorage unavailable:', e);
    }
    this.apply();
    this.startTyping(); // Restart typing animation with new language
  }

  // Typing animation using requestAnimationFrame for smoother control
  startTyping() {
    clearTimeout(this.twTimer);
    const el = $('tw');
    if (!el) return;
    const list = P[this.lang];
    this.twIndex = 0;
    this.twChar = 0;
    this.twDeleting = false;
    this.twList = list;
    this.twEl = el;
    this.twStep(performance.now());
  }

  twStep(now) {
    if (!this.twEl) return;
    const w = this.twList[this.twIndex];
    this.twEl.textContent = w.slice(0, this.twChar);

    let delay = this.twDeleting ? 28 : 55 + Math.random() * 50;

    if (!this.twDeleting && this.twChar === w.length) {
      this.twDeleting = true;
      delay = 1800;
    } else if (this.twDeleting && this.twChar === 0) {
      this.twDeleting = false;
      this.twIndex = (this.twIndex + 1) % this.twList.length;
      delay = 350;
    } else {
      this.twChar += this.twDeleting ? -1 : 1;
    }

    this.twTimer = setTimeout(() => this.twStep(performance.now()), delay);
  }

  startClock() {
    const tick = () => {
      $('clock').textContent = new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit', timeZone: ME.tz
      });
    };
    tick();
    this.clockInterval = setInterval(tick, 15000);
  }

  // Status rendering (called by status module)
  renderStatus(status = { s: null, a: '' }) {
    const t = this.t;
    const dot = $('dot');
    const stext = $('stext');
    const act = $('act');

    if (dot) {
      dot.className = 'dot ' + (status.s || '');
      // Theme switching based on status
      if (status.s === 'online') {
        document.documentElement.dataset.theme = 'white';
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      // Notify canvas engine
      if (window.canvasEngine) window.canvasEngine.setTheme(status.s === 'online');
    }

    if (stext) {
      stext.textContent = status.s ? t[status.s] : (status.err ? t.unk : t.chk);
    }
    if (act) {
      act.textContent = status.a ? status.a(t) : '';
    }
  }

  destroy() {
    clearTimeout(this.twTimer);
    clearInterval(this.clockInterval);
  }
}
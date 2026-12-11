/**
 * txrzxn.site — Admin Module
 * Secure file vault using Netlify/Cloudflare edge functions.
 * Supabase keys never touch the client.
 */

import { ME } from '../config.js';

const $ = (id) => document.getElementById(id);

export class Admin {
  constructor(i18n) {
    this.i18n = i18n;
    this.adm = $('#adm');
    this.vault = $('#vault');
    this.loginForm = $('#alogin');
    this.flist = $('#flist');
    this.vmsg = $('#vmsg');
    this.amsg = $('#amsg');
    this.token = null;
    this.fails = 0;
    this.lockUntil = 0;
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.bindEvents(), { once: true });
    } else {
      this.bindEvents();
    }
  }

  bindEvents() {
    const abtn = $('#abtn');
    if (abtn) abtn.addEventListener('click', () => this.open());

    const aclose = $('#aclose');
    if (aclose) aclose.addEventListener('click', () => this.close());

    const alogout = $('#alogout');
    if (alogout) alogout.addEventListener('click', () => this.logout());

    if (this.adm) this.adm.addEventListener('pointerdown', (e) => { if (e.target === this.adm) this.close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.adm && !this.adm.hidden) this.close(); });

    if (this.loginForm) this.loginForm.addEventListener('submit', (e) => this.login(e));
    const fup = $('#fup');
    if (fup) fup.addEventListener('change', (e) => this.upload(e));
  }

  open() {
    this.adm.hidden = false;
    this.loginForm.hidden = !this.token;
    this.vault.hidden = !this.token;
    if (!this.token) $('#au').focus();
    else this.listFiles();
  }

  close() {
    this.adm.hidden = true;
  }

  async login(e) {
    e.preventDefault();
    if (Date.now() < this.lockUntil) {
      this.amsg.textContent = this.i18n.t.tries_wait || 'Too many tries. Wait a bit.';
      return;
    }
    const email = $('#au').value.trim();
    const pw = $('#ap').value;
    this.amsg.textContent = 'Logging in...';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pw })
      });
      if (!res.ok) throw new Error('login');
      const data = await res.json();
      this.token = data.token;
      this.fails = 0;
      $('#ap').value = '';
      this.amsg.textContent = '';
      this.loginForm.hidden = true;
      this.vault.hidden = false;
      this.listFiles();
    } catch (err) {
      this.token = null;
      if (err.message === 'login') {
        if (++this.fails >= 5) { this.lockUntil = Date.now() + 30000; this.fails = 0; }
        this.amsg.textContent = 'Wrong email or password.';
      } else {
        this.amsg.textContent = 'Could not reach server. Check your connection.';
      }
    }
  }

  logout() {
    if (this.token) {
      fetch('/api/auth/logout', { method: 'POST', headers: this.authHeaders() }).catch(() => {});
    }
    this.token = null;
    this.vault.hidden = true;
    this.loginForm.hidden = false;
    this.flist.textContent = '';
    this.vmsg.textContent = '';
  }

  authHeaders() {
    return { 'Authorization': 'Bearer ' + this.token, 'Content-Type': 'application/json' };
  }

  async listFiles() {
    this.flist.textContent = 'Loading...';
    try {
      const res = await fetch('/api/files/list', { method: 'POST', headers: this.authHeaders() });
      if (!res.ok) throw new Error('list');
      const files = await res.json();
      this.renderFiles(files);
    } catch (e) {
      this.flist.textContent = 'Could not load files. Log out and back in, or check your connection.';
    }
  }

  renderFiles(files) {
    this.flist.textContent = '';
    if (!files.length) {
      this.flist.textContent = 'No files yet. Add a presentation.';
      return;
    }
    files.forEach(f => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      const dl = document.createElement('button');
      const del = document.createElement('button');
      const mb = f.size ? ` (${(f.size / 1048576).toFixed(2)} MB)` : '';
      name.textContent = this.stripPrefix(f.name) + mb;
      dl.type = del.type = 'button';
      dl.className = del.className = 'tbtn';
      dl.textContent = 'download';
      del.textContent = 'delete';
      dl.onclick = () => this.download(f.name);
      del.onclick = async () => {
        if (!confirm('Delete ' + this.stripPrefix(f.name) + '?')) return;
        try {
          const res = await fetch('/api/files/delete', {
            method: 'POST',
            headers: this.authHeaders(),
            body: JSON.stringify({ name: f.name })
          });
          this.vmsg.textContent = res.ok ? 'Deleted.' : 'Delete failed (' + res.status + ').';
        } catch (e) { this.vmsg.textContent = 'Delete failed. Check your connection.'; }
        this.listFiles();
      };
      li.append(name, dl, del);
      this.flist.appendChild(li);
    });
  }

  stripPrefix(name) {
    return name.replace(/^\d+_/, '');
  }

  async download(name) {
    this.vmsg.textContent = 'Downloading...';
    try {
      const res = await fetch('/api/files/download', {
        method: 'POST',
        headers: this.authHeaders(),
        body: JSON.stringify({ name })
      });
      if (!res.ok) throw new Error('dl');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.stripPrefix(name);
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      this.vmsg.textContent = '';
    } catch (e) { this.vmsg.textContent = 'Download failed.'; }
  }

  async upload(e) {
    const files = [...e.target.files];
    e.target.value = '';
    for (const f of files) {
      if (f.size > 50 * 1024 * 1024) {
        this.vmsg.textContent = f.name + ' is over 50 MB (the free plan limit).';
        continue;
      }
      this.vmsg.textContent = 'Uploading ' + f.name + '...';
      const key = Date.now() + '_' + f.name.replace(/[^A-Za-z0-9._-]+/g, '_');
      try {
        const res = await fetch('/api/files/upload', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + this.token },
          body: (() => { const fd = new FormData(); fd.append('file', f, key); return fd; })()
        });
        if (res.ok) this.vmsg.textContent = 'Uploaded ' + f.name + '.';
        else { let m = ''; try { m = (await res.json()).message || '' } catch (x) {} this.vmsg.textContent = 'Upload failed (' + res.status + ')' + (m ? ': ' + m : '.'); }
      } catch (err) { this.vmsg.textContent = 'Upload failed. Check your connection.'; }
    }
    this.listFiles();
  }
}
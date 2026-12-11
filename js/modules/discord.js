/**
 * txrzxn.site — Discord Presence Module
 * Polls Lanyard API for Discord status with proper visibility handling.
 */

import { ME } from '../config.js';

export class DiscordStatus {
  constructor(i18n) {
    this.i18n = i18n;
    this.interval = null;
    this.polling = false;
    this.init();
  }

  init() {
    if (!ME.discordId) {
      this.setStatus({ s: null, err: true, a: '' });
      return;
    }
    this.startPolling();
    document.addEventListener('visibilitychange', () => this.onVisibilityChange());
  }

  onVisibilityChange() {
    if (document.hidden) {
      this.stopPolling();
    } else {
      this.startPolling();
      this.poll(); // Immediate poll on return
    }
  }

  startPolling() {
    if (this.polling) return;
    this.polling = true;
    this.interval = setInterval(() => this.poll(), 30000);
  }

  stopPolling() {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
    this.polling = false;
  }

  async poll() {
    if (document.hidden) return;
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${ME.discordId}`);
      const data = await res.json();
      if (!data.success) throw new Error('api');
      const d = data.data;
      let activityFn = null;
      if (d.listening_to_spotify && d.spotify) {
        const x = d.spotify;
        activityFn = (t) => t.listen + ': ' + x.song + ' - ' + x.artist;
      } else {
        const acts = d.activities || [];
        const game = acts.find(a => a.type === 0);
        const custom = acts.find(a => a.type === 4 && a.state);
        if (game) activityFn = (t) => t.play + ' ' + game.name;
        else if (custom) activityFn = () => custom.state;
      }
      this.setStatus({ s: d.discord_status, a: activityFn });
    } catch (e) {
      this.setStatus({ s: null, err: true, a: '' });
    }
  }

  setStatus(status) {
    this.i18n.renderStatus(status);
  }

  destroy() {
    this.stopPolling();
  }
}
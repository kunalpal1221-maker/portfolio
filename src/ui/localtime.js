/**
 * localtime.js — small trust signal in Act V: the visitor's local read of
 * "what time is it where Kunal is right now." Pure Intl, no dependency.
 */
import { profile } from '../config/content.js';

export function initLocalTime() {
  const el = document.getElementById('contact-localtime');
  if (!el || !profile.timezone) return;

  const fmt = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit', minute: '2-digit', timeZone: profile.timezone,
  });
  const city = profile.location.split(',')[0];
  const tick = () => { el.textContent = `${fmt.format(new Date())} local time — ${city}`; };

  tick();
  setInterval(tick, 30000);
}

/**
 * transmission.js — Act V's "compose a message" console.
 * No backend: on submit it opens the visitor's own mail client with a
 * pre-filled mailto:, so it stays a static-site-friendly feature. The ghost
 * placeholder cycles through content.js's `contact.prompts`, and focusing
 * the input surges the key light via the same `keylight:contacthover` event
 * the contact-email link uses (ui/cinema.js) — reaching out lights it up.
 */
import { contact, profile } from '../config/content.js';
import caps from '../core/capabilities.js';

export function initTransmission() {
  const form = document.getElementById('transmission');
  const input = document.getElementById('transmission-input');
  if (!form || !input) return;

  const prompts = contact.prompts || [];
  if (prompts.length) {
    input.placeholder = prompts[0];
    if (!caps.reducedMotion) {
      let i = 0;
      setInterval(() => {
        if (document.activeElement === input || input.value) return;
        i = (i + 1) % prompts.length;
        input.placeholder = prompts[i];
      }, 2600);
    }
  }

  const flare = (on) =>
    document.dispatchEvent(new CustomEvent('keylight:contacthover', { detail: { on } }));
  input.addEventListener('focus', () => flare(true));
  input.addEventListener('blur', () => flare(false));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = input.value.trim();
    const subject = encodeURIComponent('Hello from your portfolio');
    const body = encodeURIComponent(msg || `Hi ${profile.name.split(' ')[0]},`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  });
}

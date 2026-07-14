/**
 * render-content.js — paints all text/data from config/content.js into the DOM shell.
 * Keeps content.js as the single edit surface. Runs once, before animations init.
 */
import { profile, about, projects, skills, process, contact } from '../config/content.js';

const el = (id) => document.getElementById(id);

/** split text into per-character spans (for the hero letter reveal) */
function splitChars(text) {
  return [...text]
    .map((c) => `<span class="char">${c === ' ' ? '&nbsp;' : c}</span>`)
    .join('');
}

export function renderContent() {
  // ---- ACT I hero ----
  el('hero-kicker').textContent = 'Portfolio · 2026';
  const title = el('hero-title');
  title.setAttribute('aria-label', profile.name);
  title.innerHTML =
    `<span class="line">${splitChars(profile.name.split(' ')[0])}</span>` +
    `<span class="line gradient-text">${splitChars(profile.name.split(' ').slice(1).join(' '))}</span>`;
  el('hero-role').innerHTML = `${profile.role}<span class="caret">_</span>`;
  el('hero-tagline').textContent = profile.tagline;
  el('hero-cta').innerHTML =
    `<a class="btn btn--key magnetic" href="#act-work">View the work</a>` +
    `<a class="btn btn--ghost magnetic" href="${profile.resume}" target="_blank" rel="noopener">Résumé</a>`;

  // expose portrait to CSS fallback
  document.documentElement.style.setProperty('--portrait-src', `url("${profile.portrait}")`);

  // ---- ACT II about ----
  el('about-heading').textContent = about.heading;
  el('about-bio').innerHTML = about.body.map((p) => `<p class="body">${p}</p>`).join('');
  el('about-stats').innerHTML = about.stats
    .map((s) => `<div class="stat"><div class="stat__num" data-count="${s.raw ? '' : s.value}">${s.raw ? s.value : 0}</div><div class="stat__label">${s.label}</div></div>`)
    .join('');
  el('about-panel').innerHTML =
    `<h3>Currently</h3>` +
    `<p class="body">Studying at ${about.education.school}.</p>` +
    `<div class="about__edu"><b>${about.education.degree}</b>${about.education.years}</div>`;

  // ---- ACT III work ----
  el('reel-count').textContent = `(${String(projects.length).padStart(2, '0')})`;
  el('reel-track').innerHTML = projects
    .map((p, i) => projectCard(p, i))
    .join('');

  // ---- ACT IV skills ----
  el('skills-grid').innerHTML = skills
    .map((s) => `<span class="skill" style="--b:${s.weight}" data-group="${s.group}"><span class="node"></span>${s.label}</span>`)
    .join('');
  el('process-strip').innerHTML = process
    .map((p, i) => `<span class="step" data-i="${i}">${p}</span>`)
    .join('<span class="arrow">→</span>');

  // ---- ACT V contact ----
  el('contact-title').textContent = contact.heading;
  el('contact-sub').textContent = contact.sub;
  if (contact.availability) {
    const badge = document.createElement('p');
    badge.className = 'pill pill--live';
    badge.innerHTML = `<span class="dot pulse"></span>${contact.availability}`;
    el('contact-title').before(badge);
  }
  const email = el('contact-email');
  email.textContent = profile.email;
  email.href = `mailto:${profile.email}`;
  el('contact-socials').innerHTML = profile.socials
    .map((s) => `<a class="magnetic" href="${s.href}" target="_blank" rel="noopener">${s.label} ↗</a>`)
    .join('');
  el('footer').textContent = `© ${new Date().getFullYear()} ${profile.name} · ${profile.location}`;
}

function projectCard(p, i) {
  const live = p.live
    ? `<a href="${p.live}" target="_blank" rel="noopener">Live ↗</a>`
    : `<a aria-disabled="true">Live —</a>`;
  const code = p.code
    ? `<a href="${p.code}" target="_blank" rel="noopener">Code ↗</a>`
    : `<a aria-disabled="true">Code —</a>`;
  const highlights = (p.highlights || [])
    .map((h) => `<li>${h}</li>`)
    .join('');
  return (
    `<article class="card proj" data-i="${i}">` +
    `<div class="proj__no">${String(i + 1).padStart(2, '0')}</div>` +
    `<h3 class="proj__title">${p.title}</h3>` +
    `<p class="proj__blurb">${p.blurb}</p>` +
    (highlights ? `<ul class="proj__highlights">${highlights}</ul>` : '') +
    `<div class="proj__metric">${p.metric}</div>` +
    `<div class="tags">${p.stack.map((t) => `<span class="pill">${t}</span>`).join('')}</div>` +
    `<div class="proj__links">${live}${code}</div>` +
    `</article>`
  );
}

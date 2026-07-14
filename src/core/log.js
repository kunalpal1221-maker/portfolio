/**
 * log.js — namespaced logging, silent unless ?debug is in the URL.
 * Usage: log('act3', 'card focused', index)  →  [KEYLIGHT:act3] card focused 2
 */
export const DEBUG = new URLSearchParams(location.search).has('debug');

export function log(ns, ...args) {
  if (DEBUG) console.log(`%c[KEYLIGHT:${ns}]`, 'color:#FFB25A', ...args);
}

export function warn(ns, ...args) {
  // Warnings always surface — they mean something degraded.
  console.warn(`[KEYLIGHT:${ns}]`, ...args);
}

/** Run an init fn in isolation: one broken module must never blank the page. */
export function guard(ns, fn) {
  try {
    return fn();
  } catch (err) {
    warn(ns, 'init failed, continuing without it:', err);
    return null;
  }
}

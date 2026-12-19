// Static CSS Suminagashi background helper.
// Renders zero WebGL contexts and zero animation loops — each BandUp page mounts
// its own pre-baked static WebP Japanese ink motif via pure CSS data attributes.

export function initSuminagashi() {
  return { destroy() {} };
}

const VALID_MOTIFS = new Set([
  'dashboard',
  'reading',
  'listening',
  'writing',
  'speaking',
  'vocabulary',
]);

/**
 * Mount the static full-viewport Suminagashi motif layer behind authenticated
 * workspace pages (Dashboard, modules, and Admin).
 * @param {string} [motif='dashboard']
 */
export function mountAmbientSuminagashi(motif = 'dashboard') {
  const normalized = VALID_MOTIFS.has(motif) ? motif : 'vocabulary';
  const existing = document.getElementById('app-suminagashi-bg');
  if (existing) {
    existing.dataset.motif = normalized;
    return { destroy() { existing.remove(); } };
  }

  const wrap = document.createElement('div');
  wrap.id = 'app-suminagashi-bg';
  wrap.className = 'suminagashi-ambient-layer';
  wrap.dataset.motif = normalized;
  wrap.setAttribute('aria-hidden', 'true');

  const veil = document.createElement('div');
  veil.className = 'suminagashi-ambient-veil';

  wrap.appendChild(veil);
  document.body.prepend(wrap);

  return { destroy() { wrap.remove(); } };
}

// Band gauge — Suminagashi ink arc from band 0 to 9 with tabular numeral centre.
// Used on the landing page, dashboard, and writing evaluation.

export function renderGauge(container, { value, target = null, label = 'Current band', size = 200 }) {
  const max = 9;
  const clamped = Math.max(0, Math.min(max, Number(value) || 0));
  const radius = 80;
  const circumference = Math.PI * radius; // semicircle length
  const filled = circumference * (clamped / max);
  const gradId = `gauge-grad-${label.replace(/\W/g, '')}-${Math.floor(Math.random() * 1e5)}`;

  const targetMarkup = target
    ? (() => {
        const angle = Math.PI * (1 - target / max);
        const x1 = 100 + Math.cos(angle) * 69;
        const y1 = 95 - Math.sin(angle) * 69;
        const x2 = 100 + Math.cos(angle) * 91;
        const y2 = 95 - Math.sin(angle) * 91;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
                  stroke="var(--ink-target, #606D80)" stroke-width="2.5" stroke-linecap="round"/>`;
      })()
    : '';

  container.innerHTML = `
    <svg viewBox="0 0 200 112" width="${size}" style="max-width:100%;height:auto" role="img"
         aria-label="${label}: ${clamped} out of 9${target ? `, target ${target}` : ''}">
      <path d="M 20 95 A 80 80 0 0 1 180 95" fill="none"
            class="band-arc-track gauge-seg" stroke="var(--mist-track, rgba(174,182,194,0.35))"
            stroke-width="8" stroke-linecap="round"/>
      <path d="M 20 95 A 80 80 0 0 1 180 95" fill="none"
            stroke="url(#${gradId})"
            stroke-width="8" stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${circumference}"
            class="band-arc-value" data-target-offset="${circumference - filled}"/>
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--gauge-start, #606D80)"/>
          <stop offset="55%" stop-color="var(--gauge-mid, #1E2D4A)"/>
          <stop offset="100%" stop-color="var(--gauge-end, #0A1A33)"/>
        </linearGradient>
      </defs>
      ${targetMarkup}
      <text x="100" y="76" text-anchor="middle"
            font-family="'Jost', sans-serif" font-weight="400" font-size="38"
            style="font-variant-numeric: tabular-nums"
            fill="currentColor">${clamped ? clamped.toFixed(1) : '—'}</text>
      <text x="100" y="100" text-anchor="middle" font-family="'Jost', sans-serif"
            font-size="9.5" font-weight="500" letter-spacing="2"
            fill="var(--dilute-ink, #606D80)" style="text-transform:uppercase">${label}</text>
    </svg>`;

  requestAnimationFrame(() => {
    const arc = container.querySelector('.band-arc-value');
    if (!arc) return;
    arc.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)';
    requestAnimationFrame(() => {
      arc.setAttribute('stroke-dashoffset', arc.dataset.targetOffset);
    });
  });
}

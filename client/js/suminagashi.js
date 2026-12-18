// Procedural Suminagashi Fluid Ink Basin (HTML5 Canvas)
// Renders authentic concentric marbled indigo ink rings displaced through
// organic vortex/comb currents, with smooth pointer drag and click-to-drop ink.
// Honors prefers-reduced-motion and adapts live to html.dark theme toggles.

function isDarkMode() {
  return document.documentElement.classList.contains('dark');
}

function getPalette(dark) {
  if (dark) {
    return {
      core: 'rgba(216, 230, 248, 0.92)',
      deep: 'rgba(184, 206, 235, 0.52)',
      mid: 'rgba(122, 154, 198, 0.34)',
      soft: 'rgba(84, 114, 158, 0.18)',
      wash: 'rgba(42, 68, 108, 0.14)',
      halo: 'rgba(148, 178, 220, 0.08)',
    };
  }
  return {
    core: 'rgba(10, 26, 51, 0.92)',
    deep: 'rgba(10, 26, 51, 0.56)',
    mid: 'rgba(30, 45, 74, 0.34)',
    soft: 'rgba(96, 109, 128, 0.20)',
    wash: 'rgba(174, 182, 194, 0.16)',
    halo: 'rgba(10, 26, 51, 0.06)',
  };
}

/**
 * Initialize a Suminagashi fluid ink canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [opts]
 * @param {'hero'|'ambient'|'mini'|'auth'|'bloom'} [opts.variant='hero']
 * @param {boolean} [opts.interactive=true]
 * @param {function} [opts.onFlowChange] - optional callback({ velocity, drops })
 */
export function initSuminagashi(canvas, opts = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const variant = opts.variant || 'hero';
  const interactive = opts.interactive !== false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let time = 0;

  // Pointer & fluid wake state
  const pointer = {
    x: 0.72, y: 0.42,
    tx: 0.72, ty: 0.42,
    vx: 0, vy: 0,
    active: false,
  };

  // Interactive user ink drops (added on click in hero/auth)
  const userDrops = [];

  // Base Suminagashi drop seeds (normalized coordinates 0..1)
  function getSeeds() {
    if (variant === 'mini') {
      return [
        { x: 0.48, y: 0.62, r: 0.56, rings: 12, core: true, phase: 0.2 },
        { x: 0.85, y: 0.20, r: 0.50, rings: 9, core: false, phase: 1.8 },
      ];
    }
    if (variant === 'bloom') {
      return [
        { x: 0.72, y: 0.58, r: 0.68, rings: 18, core: true, phase: 0.5 },
        { x: 0.42, y: 0.30, r: 0.45, rings: 10, core: false, phase: 2.3 },
      ];
    }
    if (variant === 'auth') {
      return [
        { x: 0.68, y: 0.40, r: 0.62, rings: 22, core: true, phase: 0.4 },
        { x: 0.28, y: 0.78, r: 0.58, rings: 16, core: false, phase: 2.1 },
        { x: 0.88, y: 0.85, r: 0.48, rings: 12, core: false, phase: 3.7 },
      ];
    }
    if (variant === 'ambient') {
      // Full-viewport Suminagashi basin for Dashboard & module workspaces:
      // echoes the landing page's upper-right focal ink well and flowing diagonal currents
      // while spreading gentle feathered swirls across the open margins behind translucent cards.
      return [
        { x: 0.88, y: 0.24, r: 0.44, rings: 22, core: true, phase: 0.2 },
        { x: 0.64, y: 0.54, r: 0.46, rings: 16, core: false, phase: 1.7 },
        { x: 0.22, y: 0.76, r: 0.42, rings: 15, core: false, phase: 3.1 },
        { x: 0.92, y: 0.86, r: 0.36, rings: 13, core: false, phase: 4.5 },
      ];
    }
    // 'hero' — echoes the serene upper-right ink well + feathered diagonal currents
    return [
      { x: 0.84, y: 0.37, r: 0.44, rings: 24, core: true, phase: 0.0 },
      { x: 0.66, y: 0.52, r: 0.42, rings: 18, core: false, phase: 1.4 },
      { x: 0.56, y: 0.12, r: 0.38, rings: 14, core: false, phase: 2.8 },
      { x: 0.94, y: 0.76, r: 0.36, rings: 14, core: false, phase: 4.1 },
    ];
  }

  const baseSeeds = getSeeds();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reducedMotion) render(0.6);
  }

  // Smooth multi-harmonic marbling advection field (gives authentic Suminagashi feathered swirls)
  function advect(px, py, t) {
    const nx = px / width;
    const ny = py / height;

    // Primary diagonal stream current (sweeps gracefully from upper-center toward bottom-right)
    const wave1 = Math.sin(nx * 5.2 + ny * 2.8 - t * 0.38) * 26;
    const wave2 = Math.cos(nx * 3.1 - ny * 6.4 + t * 0.29) * 22;

    // Fine feathered comb ripple (classic suminagashi filament texture)
    const featherX = Math.sin(ny * 14.5 + nx * 4.2 + t * 0.55) * 9.5;
    const featherY = Math.cos(nx * 13.0 - ny * 5.1 - t * 0.48) * 8.5;

    // Vortex swirl near the right ink well
    const vx = (variant === 'mini' ? 0.48 : variant === 'ambient' ? 0.88 : 0.84) * width;
    const vy = (variant === 'mini' ? 0.62 : variant === 'ambient' ? 0.24 : 0.37) * height;
    const dvx = px - vx;
    const dvy = py - vy;
    const distV = Math.hypot(dvx, dvy) + 1;
    const swirl = Math.exp(-distV / (Math.min(width, height) * 0.36)) * 0.55;
    const sx = -dvy * swirl * Math.sin(t * 0.25 + distV * 0.012);
    const sy = dvx * swirl * Math.sin(t * 0.25 + distV * 0.012);

    // Interactive pointer drag current
    let mx = 0;
    let my = 0;
    if (interactive) {
      const ppx = pointer.x * width;
      const ppy = pointer.y * height;
      const dx = px - ppx;
      const dy = py - ppy;
      const dist = Math.hypot(dx, dy);
      const radius = Math.min(width, height) * 0.34;
      if (dist < radius && dist > 0.001) {
        const falloff = (1 - dist / radius);
        const f2 = falloff * falloff;
        const wake = variant === 'ambient' ? 0.55 : 1;
        mx = (pointer.vx * f2 * 260 + (dx / dist) * f2 * 14) * wake;
        my = (pointer.vy * f2 * 260 + (dy / dist) * f2 * 14) * wake;
      }
    }

    const scale = variant === 'mini' ? 0.22 : 1;
    return [
      px + (wave1 + featherX + sx) * scale + mx,
      py + (wave2 + featherY + sy) * scale + my,
    ];
  }

  function drawSeed(seed, t, pal) {
    const cx = seed.x * width;
    const cy = seed.y * height;
    const maxR = seed.r * Math.max(width, height) * (seed.scale ?? 1);
    const ringCount = seed.rings;
    const segments = variant === 'mini' ? 44 : 84;
    const ageAlpha = seed.bornAt != null ? Math.min(1, (t - seed.bornAt) * 1.4) : 1;

    // Soft ambient wash under the ink rings
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxR * 0.9);
    grad.addColorStop(0, pal.wash);
    grad.addColorStop(0.55, pal.halo);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Concentric advected suminagashi rings
    for (let rIdx = 0; rIdx < ringCount; rIdx++) {
      const frac = (rIdx + 1) / ringCount;
      // Non-linear spacing creates clustered dense filaments like real marbled paper
      const radius = maxR * Math.pow(frac, 1.18) * ageAlpha;
      if (radius < 3) continue;

      ctx.beginPath();
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        // Organic non-circular initial drop contour
        const wobble =
          1 +
          0.11 * Math.sin(theta * 3 + seed.phase + rIdx * 0.22) +
          0.07 * Math.cos(theta * 5 - seed.phase * 1.3 + t * 0.2);
        const rx = cx + Math.cos(theta) * radius * wobble * (variant === 'hero' || variant === 'ambient' ? 1.24 : 1.08);
        const ry = cy + Math.sin(theta) * radius * wobble * 0.86;
        const [ax, ay] = advect(rx, ry, t + rIdx * 0.04);
        if (s === 0) ctx.moveTo(ax, ay);
        else ctx.lineTo(ax, ay);
      }
      ctx.closePath();

      // Alternate dense indigo bands with delicate feathered mist bands
      const band = rIdx % 4;
      if (band === 0) {
        ctx.strokeStyle = pal.deep;
        ctx.lineWidth = variant === 'mini' ? 0.9 : (1.55 - frac * 0.7);
      } else if (band === 1) {
        ctx.strokeStyle = pal.mid;
        ctx.lineWidth = variant === 'mini' ? 0.7 : (1.15 - frac * 0.45);
      } else if (band === 2) {
        ctx.strokeStyle = pal.soft;
        ctx.lineWidth = variant === 'mini' ? 0.55 : 0.8;
      } else {
        ctx.strokeStyle = pal.wash;
        ctx.lineWidth = variant === 'mini' ? 0.5 : 2.1;
      }
      ctx.stroke();
    }

    // Crisp focal ink-well drop (matching the iconic Suimen dark pool)
    if (seed.core) {
      const [coreX, coreY] = advect(cx, cy, t);
      const coreR = variant === 'mini' ? 7.5 : Math.max(15, Math.min(26, width * 0.019));

      // Outer ink meniscus ring
      ctx.beginPath();
      ctx.ellipse(coreX, coreY, coreR * 1.28, coreR * 0.96, -0.12, 0, Math.PI * 2);
      ctx.fillStyle = pal.mid;
      ctx.fill();

      // Deep indigo pool
      ctx.beginPath();
      ctx.ellipse(coreX, coreY, coreR, coreR * 0.76, -0.12, 0, Math.PI * 2);
      ctx.fillStyle = pal.core;
      ctx.fill();

      // Delicate specular highlight arc inside the drop
      ctx.beginPath();
      ctx.ellipse(coreX - coreR * 0.16, coreY - coreR * 0.14, coreR * 0.44, coreR * 0.26, -0.25, 0, Math.PI * 2);
      ctx.strokeStyle = isDarkMode() ? 'rgba(6, 13, 26, 0.55)' : 'rgba(246, 247, 249, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Sweeping horizontal-diagonal ink ribbons that link the drops across the basin
  function drawRibbons(t, pal) {
    if (variant === 'mini') return;
    const ribbonCount = variant === 'hero' ? 14 : variant === 'ambient' ? 12 : 9;
    const steps = 64;
    const startX = variant === 'ambient' ? 0.02 : 0.22;
    const spanX = variant === 'ambient' ? 1.04 : 0.84;
    for (let i = 0; i < ribbonCount; i++) {
      const yFrac = 0.06 + (i / ribbonCount) * 0.90;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const xFrac = startX + (s / steps) * spanX;
        const px = xFrac * width;
        const py = (yFrac + 0.14 * Math.sin(xFrac * 3.8 + i * 0.45 + t * 0.22)) * height;
        const [ax, ay] = advect(px, py, t + i * 0.06);
        if (s === 0) ctx.moveTo(ax, ay);
        else ctx.lineTo(ax, ay);
      }
      ctx.strokeStyle = i % 3 === 0 ? pal.mid : pal.soft;
      ctx.lineWidth = i % 3 === 0 ? 1.15 : 0.65;
      ctx.stroke();
    }
  }

  function render(t) {
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette(isDarkMode());

    drawRibbons(t, pal);
    for (const seed of baseSeeds) {
      drawSeed(seed, t, pal);
    }
    for (let i = userDrops.length - 1; i >= 0; i--) {
      const d = userDrops[i];
      if (t - d.bornAt > 12) {
        userDrops.splice(i, 1);
        continue;
      }
      drawSeed(d, t, pal);
    }
  }

  function frame() {
    time += variant === 'ambient' ? 0.0075 : 0.012;
    const prevX = pointer.x;
    const prevY = pointer.y;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    pointer.vx = pointer.vx * 0.88 + (pointer.x - prevX) * 0.35;
    pointer.vy = pointer.vy * 0.88 + (pointer.y - prevY) * 0.35;

    render(time);

    if (opts.onFlowChange && Math.floor(time * 10) % 4 === 0) {
      const speed = Math.min(9.9, (Math.hypot(pointer.vx, pointer.vy) * 180 + 0.4)).toFixed(2);
      opts.onFlowChange({ velocity: speed, drops: baseSeeds.length + userDrops.length });
    }

    rafId = requestAnimationFrame(frame);
  }

  // Event listeners
  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    pointer.active = true;
  };

  const onClick = (e) => {
    if (!interactive || variant === 'mini' || variant === 'ambient') return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
    if (userDrops.length >= 4) userDrops.shift();
    userDrops.push({
      x: nx,
      y: ny,
      r: 0.24,
      rings: 10,
      core: false,
      phase: Math.random() * Math.PI * 2,
      bornAt: time,
    });
    if (reducedMotion) render(time);
  };

  const themeObserver = new MutationObserver(() => {
    if (reducedMotion) render(time);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  if (interactive) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('click', onClick);
  }

  if (reducedMotion) {
    render(0.6);
  } else {
    rafId = requestAnimationFrame(frame);
  }

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onClick);
    },
  };
}

/**
 * Mount the full-viewport ambient Suminagashi watery ink background behind
 * authenticated workspace pages (Dashboard, modules, and Admin).
 * Safe to call multiple times; mounts at most once per document.
 */
export function mountAmbientSuminagashi() {
  if (document.getElementById('app-suminagashi-bg')) return null;

  const wrap = document.createElement('div');
  wrap.id = 'app-suminagashi-bg';
  wrap.className = 'suminagashi-ambient-layer';
  wrap.setAttribute('aria-hidden', 'true');

  const canvas = document.createElement('canvas');
  canvas.className = 'w-full h-full block';

  const veil = document.createElement('div');
  veil.className = 'suminagashi-ambient-veil';

  wrap.appendChild(canvas);
  wrap.appendChild(veil);
  document.body.prepend(wrap);

  return initSuminagashi(canvas, { variant: 'ambient', interactive: true });
}

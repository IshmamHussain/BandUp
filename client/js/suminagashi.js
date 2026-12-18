// Real-Time WebGL Suminagashi Fluid Ink Basin
// Renders authentic painterly Japanese marbled indigo ink on warm Washi paper
// (and nocturnal dark-water indigo in dark mode) using low-frequency sweeping
// triple domain-warped FBM ribbon bundles, generous open water negative space,
// silky watercolor washes, and a sleek elliptical ink pool gliding continuously
// in an autonomous, meditative water stream.
//
// Variants:
// - 'hero'          : Full landing hero basin (open left Washi margin, mid-right ink well, sweeping diagonal marbling)
// - 'ambient'       : Calm full-viewport basin behind Dashboard, all study modules, and Admin pages
// - 'auth'          : Auth split-screen panel marbling
// - 'indigo'        : Deep midnight-indigo marbled ink smoke (featured dark cards)
// - 'chrysanthemum' : Organic wispy feathered ink bloom in the lower-right corner (Speaking Studio card)

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform float u_dark;       // 0.0 = light Washi, 1.0 = dark Nocturnal Basin
uniform int u_variant;      // 0=hero, 1=ambient, 2=auth, 3=indigo, 4=chrysanthemum

// ---- Smooth gradient-like 2D noise ----
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = ROT * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float fbmSoft(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = ROT * p * 1.98 + vec2(9.3, 14.8);
    a *= 0.5;
  }
  return v;
}

// Delicate handmade Washi paper grain (never crunchy)
float washiGrain(vec2 uv) {
  vec2 px = uv * u_res;
  float fine = noise(px * 0.35) * 0.5 + noise(px * 0.11) * 0.5;
  float fibers = noise(vec2(px.x * 0.025, px.y * 0.22)) * 0.5
               + noise(vec2(px.x * 0.20, px.y * 0.03)) * 0.5;
  return (fine * 0.55 + fibers * 0.45) - 0.5;
}

// ---- Variant 4: Organic Feathered Ink Bloom (bottom-right of Speaking card) ----
vec4 renderChrysanthemum(vec2 uv, float aspect, float t) {
  vec3 lightPaper = vec3(0.961, 0.957, 0.945);
  vec3 darkPaper  = vec3(0.052, 0.098, 0.176);
  vec3 baseCol = mix(lightPaper, darkPaper, u_dark);

  vec2 center = vec2(0.74 * aspect, 0.34);
  vec2 p = vec2(uv.x * aspect, uv.y) - center;

  // Domain-warp the bloom coordinates so ink tendrils bend organically like water drop dispersal
  vec2 wp = p * 3.4;
  vec2 warp = vec2(
    fbmSoft(wp + vec2(1.4, t * 0.03)) - 0.5,
    fbmSoft(wp + vec2(6.8, -t * 0.025)) - 0.5
  );
  vec2 pw = p + warp * 0.14;
  float r = length(pw);
  float ang = atan(pw.y, pw.x);

  // Curved organic filaments rather than straight geometric rays
  float curl = fbm(vec2(cos(ang) * 2.2 + r * 3.2, sin(ang) * 2.2 - r * 2.8 + t * 0.03));
  float wisps = pow(1.0 - abs(sin(ang * 7.0 + curl * 6.5 + r * 9.0)), 3.0);
  float fineThreads = pow(1.0 - abs(sin(ang * 15.0 + curl * 9.0 - r * 14.0)), 4.5);

  float reach = 0.22 + 0.24 * curl;
  float body = smoothstep(reach + 0.16, 0.02, r);
  float halo = smoothstep(reach + 0.28, 0.04, r) * curl;
  float core = smoothstep(0.08 + 0.03 * curl, 0.01, r);

  float ink = clamp(
    core * 0.85 +
    body * (0.16 + 0.52 * wisps + 0.34 * fineThreads) +
    halo * 0.14,
    0.0, 1.0
  );

  float grain = washiGrain(uv);
  vec3 lightDeep = vec3(0.039, 0.102, 0.200);
  vec3 lightMid  = vec3(0.320, 0.400, 0.515);
  vec3 darkDeep  = vec3(0.760, 0.840, 0.940);
  vec3 darkMid   = vec3(0.300, 0.435, 0.625);

  vec3 inkCol = mix(
    mix(lightMid, lightDeep, smoothstep(0.25, 0.80, ink)),
    mix(darkMid, darkDeep, smoothstep(0.25, 0.80, ink)),
    u_dark
  );

  vec3 col = mix(baseCol + grain * 0.014, inkCol, ink * mix(0.84, 0.56, u_dark));
  return vec4(col, 1.0);
}

// ---- Variant 3: Deep Indigo Marbled Smoke (Featured dark cards) ----
vec4 renderIndigoCard(vec2 uv, float aspect, float t) {
  vec2 p = vec2(uv.x * aspect, uv.y) * 1.35;

  vec2 q = vec2(
    fbm(p + vec2(0.0, t * 0.028)),
    fbm(p + vec2(5.2, 1.3 - t * 0.022))
  );
  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7 + t * 0.020, 9.2)),
    fbm(p + 2.4 * q + vec2(8.3, 2.8 - t * 0.018))
  );
  float f = fbm(p + 2.0 * r);

  float phi = f * 3.8 + r.x * 1.9 - r.y * 1.2 + (uv.x * 0.7 - uv.y * 0.5);
  float clouds = smoothstep(0.30, 0.80, f);
  float silky = pow(1.0 - abs(sin(phi * 3.8)), 3.2) * smoothstep(0.28, 0.75, r.x);
  float fine = pow(1.0 - abs(sin(phi * 8.2 + q.y * 2.2)), 6.0) * 0.6;

  // Keep upper-left deeper for crisp white typography
  float mask = smoothstep(-0.15, 1.1, uv.x * 0.60 + (1.0 - uv.y) * 0.55);

  vec3 deepBg   = mix(vec3(0.032, 0.078, 0.160), vec3(0.052, 0.112, 0.215), u_dark);
  vec3 midNavy  = vec3(0.110, 0.205, 0.350);
  vec3 mistWisp = vec3(0.640, 0.740, 0.860);

  vec3 col = deepBg;
  col = mix(col, midNavy, clouds * 0.52 * (0.45 + 0.55 * mask));
  col = mix(col, mistWisp, clamp((silky * 0.24 + fine * 0.18) * (0.35 + 0.65 * mask), 0.0, 0.38));
  col += washiGrain(uv) * 0.015;
  return vec4(col, 1.0);
}

// ---- Variants 0, 1, 2: Authentic Suimen-Style Suminagashi Marbled Basin ----
vec4 renderBasin(vec2 uv, float aspect, float t) {
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Focal elliptical ink drop well (mid-right, gently breathing on the current)
  vec2 wellPos = (u_variant == 2)
    ? vec2(0.72 * aspect, 0.54)
    : (u_variant == 1)
      ? vec2(0.87 * aspect, 0.64)
      : vec2(0.86 * aspect, 0.56);
  wellPos += vec2(sin(t * 0.18) * 0.006, cos(t * 0.14) * 0.005);

  vec2 toWell = p - wellPos;
  // Sleek horizontal-elliptical ink drop proportions (wider than tall, natural perspective)
  vec2 wellEll = vec2(toWell.x * 0.82, toWell.y * 1.42);
  float distWell = length(wellEll);
  float distRaw = length(toWell);

  // Gentle fluid deflection curving currents around the focal ink well
  float swirlAngle = exp(-distRaw * 2.2) * (1.32 + 0.08 * sin(t * 0.22));
  float cs = cos(swirlAngle);
  float sn = sin(swirlAngle);
  vec2 swirled = wellPos + mat2(cs, -sn, sn, cs) * toWell;

  // Low-frequency sweeping river coordinate flowing steadily in its own autonomous stream
  vec2 streamDrift = vec2(-t * 0.032, t * 0.018);
  vec2 flow = vec2(swirled.x * 0.78, swirled.y * 1.08) + streamDrift;
  // Sweeping S-curve diagonal drift from upper-center down-right under the ink well
  flow.y += 0.24 * sin(swirled.x * 2.1 - 0.6 + t * 0.085);
  flow.x -= 0.18 * cos(swirled.y * 2.4 - t * 0.070);

  // Triple domain-warped FBM at painterly scale
  vec2 q = vec2(
    fbm(flow + vec2(0.0, t * 0.042)),
    fbm(flow + vec2(4.6, 1.8 - t * 0.035))
  );
  vec2 r = vec2(
    fbm(flow + 2.35 * q + vec2(1.9 - t * 0.032, 8.4)),
    fbm(flow + 2.35 * q + vec2(7.7, 3.1 + t * 0.028))
  );
  float f = fbm(flow + 1.85 * r);
  float softDetail = fbmSoft(flow * 1.85 + r * 2.1);

  // Primary sweeping river phase (smooth autonomous progression along the water stream)
  float riverY = uv.y + 0.34 * uv.x - 0.52 + (f - 0.5) * 0.42 + (r.x - 0.5) * 0.24;
  float streamPhase =
    riverY * 5.2 +
    distWell * 2.6 +
    r.y * 1.85 +
    q.x * 1.15 -
    t * 0.12;

  // ---- Ribbon Bundle Envelope (THE secret to Suimen's airy, calm paper negative space!) ----
  // Clusters the marbling into 2-3 sweeping calligraphic streams with clean open paper between them:
  // 1) Main sweeping current flowing from upper-center down-right underneath the ink well
  float mainStream = exp(-pow((uv.y - (0.36 + 0.54 * pow(max(0.0, 0.78 - uv.x), 1.35) + (f - 0.5) * 0.24)) * 3.1, 2.0));
  // 2) Secondary fanning wave curving beneath the main stream toward the bottom-center cards
  float lowerStream = exp(-pow((uv.y - (0.14 + 0.24 * sin(uv.x * 3.6 - 0.5) + (r.x - 0.5) * 0.22)) * 3.6, 2.0))
                    * smoothstep(0.24, 0.62, uv.x);
  // 3) Upper-right graceful arc curling around the right edge above the ink well
  float upperArc = exp(-pow((distRaw - 0.30 + (q.y - 0.5) * 0.14) * 5.2, 2.0))
                 * smoothstep(0.45, 0.82, uv.x);

  float streamBundle = clamp(max(max(mainStream, lowerStream * 0.90), upperArc * 0.85), 0.0, 1.0);

  // Spatial composition mask (keeps left ~34% calm open Washi on hero)
  float compositionMask;
  if (u_variant == 1) {
    // Ambient workspace mode: serene sweeping currents across right, bottom, and soft mid-left
    float rightFlow = smoothstep(0.08, 0.66, uv.x + (0.45 - uv.y) * 0.22 + (f - 0.5) * 0.22);
    float lowerFlow = smoothstep(0.45, 0.02, uv.y) * smoothstep(0.45, 0.08, uv.x) * 0.52;
    compositionMask = clamp(max(rightFlow * (0.28 + 0.72 * streamBundle), lowerFlow * (0.35 + 0.65 * f)), 0.0, 1.0);
  } else if (u_variant == 2) {
    // Auth right panel
    compositionMask = clamp(0.32 + 0.68 * streamBundle, 0.0, 1.0);
  } else {
    // Hero: open clean left margin for typography, lush sweeping streams center-bottom & right
    float leftFade = smoothstep(0.26, 0.54, uv.x + (0.38 - uv.y) * 0.28 + (f - 0.5) * 0.14);
    compositionMask = leftFade * (0.20 + 0.80 * streamBundle);
  }

  // ---- Painterly Suminagashi Marbled Pigment Layers ----
  // 1) Translucent watercolor wash under the ribbon bundles
  float washBand = smoothstep(0.22, 0.78, f * 0.6 + softDetail * 0.4) * (0.24 + 0.42 * streamBundle);
  // 2) Silky primary marbled ribbons (smooth, layered, non-jagged)
  float primaryRibbons = pow(1.0 - abs(sin(streamPhase * 3.6)), 3.0) * smoothstep(0.18, 0.72, softDetail);
  // 3) Nested fine dark-indigo watercolor filaments inside the ribbons
  float fineFilaments = pow(1.0 - abs(sin(streamPhase * 8.4 + softDetail * 2.2)), 5.8) * smoothstep(0.26, 0.76, f);
  // 4) Whisper-thin feathered outer veins
  float ghostVeins = pow(1.0 - abs(sin(streamPhase * 14.0 - q.y * 2.6)), 8.0) * 0.45;

  // Tight silky concentric ripple wrap right around the ink well
  float wellAura = exp(-distWell * 4.8) * (0.32 + 0.68 * pow(1.0 - abs(sin(distWell * 34.0 + r.x * 2.4)), 2.8));

  // Delicate crinkly hairline trail drifting upward-left from the ink well (subtle watercolor vein, never a bright beam)
  float trail = 0.0;
  if (p.y > wellPos.y + 0.015) {
    float dy = p.y - wellPos.y;
    float meander = (fbmSoft(vec2(dy * 11.0, 2.3 + t * 0.02)) - 0.5) * 0.07
                  + (noise(vec2(dy * 32.0, 7.1)) - 0.5) * 0.014;
    float pathX = wellPos.x - dy * 0.34 + meander;
    float d1 = abs(p.x - pathX);
    float width1 = 0.0014 + 0.0016 * noise(vec2(dy * 26.0, 1.9));
    float t1 = exp(-pow(d1 / width1, 2.0)) * smoothstep(0.56, 0.02, dy) * (0.35 + 0.65 * noise(vec2(dy * 22.0, 4.1)));

    // Second whisper-thin fainter vein further left
    float meander2 = (fbmSoft(vec2(dy * 9.0 + 6.2, 5.1 - t * 0.018)) - 0.5) * 0.085;
    float pathX2 = wellPos.x - 0.19 - dy * 0.44 + meander2;
    float d2 = abs(p.x - pathX2);
    float t2 = exp(-pow(d2 / 0.0014, 2.0)) * smoothstep(0.54, 0.06, dy) * 0.42;

    trail = (t1 * 0.68 + t2 * 0.48) * (u_variant == 1 ? 0.50 : 0.85);
  }

  float grain = washiGrain(uv);
  float totalInk = clamp(
    (washBand * 0.34 + primaryRibbons * 0.52 + fineFilaments * 0.64 + ghostVeins * 0.34) * compositionMask +
    wellAura * 0.50 +
    trail,
    0.0, 1.0
  );
  if (u_variant == 1) {
    totalInk *= 0.82;
  }
  // Gentle organic paper absorption feathering
  totalInk = clamp(totalInk + grain * 0.045 * smoothstep(0.04, 0.35, totalInk), 0.0, 1.0);

  // ---- Authentic Washi & Nocturnal Indigo Palette ----
  vec3 lightPaper = vec3(0.953, 0.949, 0.933) + vec3(grain * 0.022) - vec3(0.008) * (1.0 - uv.y);
  vec3 darkPaper  = vec3(0.026, 0.054, 0.106) + vec3(grain * 0.010) + vec3(0.008, 0.016, 0.032) * uv.x;
  vec3 paperCol   = mix(lightPaper, darkPaper, u_dark);

  // Light mode: pale silver-mist wash -> Prussian slate -> deep midnight indigo (#0A1A33)
  vec3 lMist = vec3(0.715, 0.752, 0.805);
  vec3 lMid  = vec3(0.220, 0.320, 0.465);
  vec3 lDeep = vec3(0.039, 0.102, 0.200);

  // Dark mode: deep muted slate-navy -> soft indigo mist -> serene pale moon-mist (calm, zero neon)
  vec3 dMist = vec3(0.115, 0.195, 0.315);
  vec3 dMid  = vec3(0.275, 0.400, 0.565);
  vec3 dDeep = vec3(0.665, 0.755, 0.870);

  vec3 lightPigment = mix(lMist, lMid, smoothstep(0.12, 0.50, totalInk));
  lightPigment = mix(lightPigment, lDeep, smoothstep(0.46, 0.88, totalInk));

  vec3 darkPigment = mix(dMist, dMid, smoothstep(0.14, 0.52, totalInk));
  darkPigment = mix(darkPigment, dDeep, smoothstep(0.52, 0.90, totalInk));

  vec3 pigmentCol = mix(lightPigment, darkPigment, u_dark);
  float blendStrength = smoothstep(0.02, 0.92, totalInk) * mix(0.92, 0.74, u_dark);
  vec3 col = mix(paperCol, pigmentCol, blendStrength);

  // ---- Sleek Glossy Focal Liquid Ink Pool (NO bullseye O-ring!) ----
  float wellRadius = (u_variant == 1) ? 0.026 : 0.034;
  float warpedWellDist = distWell + (softDetail - 0.5) * 0.0045;
  float softRim = smoothstep(wellRadius * 1.42, wellRadius * 0.92, warpedWellDist);
  float corePool = smoothstep(wellRadius * 1.02, wellRadius * 0.72, warpedWellDist);

  // Delicate curved meniscus crescent glint along upper-left edge only
  float crescentAngle = atan(wellEll.y, wellEll.x);
  float upperLeftArc = smoothstep(0.3, 0.95, sin(crescentAngle - 0.45));
  float glintBand = smoothstep(wellRadius * 0.76, wellRadius * 0.62, warpedWellDist)
                  * smoothstep(wellRadius * 0.46, wellRadius * 0.60, warpedWellDist)
                  * upperLeftArc;

  vec3 rimCol  = mix(vec3(0.235, 0.335, 0.475), vec3(0.330, 0.455, 0.625), u_dark);
  vec3 coreCol = mix(vec3(0.024, 0.068, 0.145), vec3(0.012, 0.030, 0.070), u_dark);
  vec3 glintCol = mix(vec3(0.760, 0.820, 0.895), vec3(0.740, 0.830, 0.940), u_dark);

  float wellAlpha = (u_variant == 1) ? 0.72 : 0.96;
  col = mix(col, rimCol, softRim * 0.48 * wellAlpha);
  col = mix(col, coreCol, corePool * 0.94 * wellAlpha);
  // Subtle whisper-thin outer edge sheen in dark mode so the dark ink bead reads cleanly
  float darkEdge = smoothstep(wellRadius * 1.06, wellRadius * 0.92, warpedWellDist)
                 * smoothstep(wellRadius * 0.80, wellRadius * 0.92, warpedWellDist);
  col = mix(col, vec3(0.62, 0.74, 0.88), darkEdge * u_dark * 0.40 * wellAlpha);
  col = mix(col, glintCol, glintBand * corePool * mix(0.26, 0.34, u_dark) * wellAlpha);

  return vec4(col, 1.0);
}

void main() {
  float aspect = u_res.x / max(1.0, u_res.y);
  if (u_variant == 4) {
    gl_FragColor = renderChrysanthemum(v_uv, aspect, u_time);
  } else if (u_variant == 3) {
    gl_FragColor = renderIndigoCard(v_uv, aspect, u_time);
  } else {
    gl_FragColor = renderBasin(v_uv, aspect, u_time);
  }
}
`;

const VARIANT_ID = {
  hero: 0,
  ambient: 1,
  auth: 2,
  indigo: 3,
  bloom: 3,
  chrysanthemum: 4,
};

function isDarkMode() {
  return document.documentElement.classList.contains('dark');
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function render2DFallback(canvas, variant) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy() {} };
  const draw = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    canvas.width = w;
    canvas.height = h;
    const dark = isDarkMode();
    ctx.fillStyle = variant === 'indigo' || variant === 'bloom'
      ? '#0A1A33'
      : (dark ? '#060D1A' : '#F3F2EE');
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.85, h * 0.44, 8, w * 0.72, h * 0.52, Math.max(w, h) * 0.65);
    g.addColorStop(0, dark ? 'rgba(184,206,235,0.24)' : 'rgba(10,26,51,0.32)');
    g.addColorStop(0.45, dark ? 'rgba(84,114,158,0.12)' : 'rgba(96,109,128,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
  const ro = new ResizeObserver(draw);
  ro.observe(canvas);
  const mo = new MutationObserver(draw);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  draw();
  return { destroy() { ro.disconnect(); mo.disconnect(); } };
}

/**
 * Initialize a real-time WebGL Suminagashi fluid ink canvas.
 * Flows autonomously in a calm continuous water stream without pointer coupling.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [opts]
 * @param {'hero'|'ambient'|'auth'|'indigo'|'bloom'|'chrysanthemum'} [opts.variant='hero']
 */
export function initSuminagashi(canvas, opts = {}) {
  if (!canvas) return null;
  const variant = opts.variant || 'hero';
  const variantId = VARIANT_ID[variant] ?? 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'default' })
    || canvas.getContext('experimental-webgl');
  if (!gl) return render2DFallback(canvas, variant);

  const prog = createProgram(gl);
  if (!prog) return render2DFallback(canvas, variant);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'a_pos');
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uDark = gl.getUniformLocation(prog, 'u_dark');
  const uVariant = gl.getUniformLocation(prog, 'u_variant');

  let width = 1;
  let height = 1;
  let rafId = null;
  let visible = true;
  let time = 1.4;
  let darkVal = isDarkMode() ? 1.0 : 0.0;
  let darkTarget = darkVal;
  let lastTs = performance.now();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const maxDpr = variantId === 1 ? 1.25 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    if (reducedMotion) drawFrame(0);
  }

  function drawFrame(dt) {
    darkVal += (darkTarget - darkVal) * Math.min(1, dt * 7.0);

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, time);
    gl.uniform1f(uDark, darkVal);
    gl.uniform1i(uVariant, variantId);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  const speed = variantId === 1 ? 0.62 : (variantId >= 3 ? 0.45 : 0.85);

  function tick(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (visible && !document.hidden) {
      time += dt * speed;
      drawFrame(dt);
    }
    rafId = requestAnimationFrame(tick);
  }

  const themeObserver = new MutationObserver(() => {
    darkTarget = isDarkMode() ? 1.0 : 0.0;
    if (reducedMotion) {
      darkVal = darkTarget;
      drawFrame(0);
    }
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
  });
  io.observe(canvas);

  resize();

  if (reducedMotion) {
    drawFrame(0);
  } else {
    rafId = requestAnimationFrame(tick);
  }

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      io.disconnect();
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

  return initSuminagashi(canvas, { variant: 'ambient' });
}

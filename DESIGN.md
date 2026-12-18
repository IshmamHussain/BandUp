# Design System — BandUp

## Visual World

**Shallow Basin of Suminagashi Ink** (`medium-native-fluid-ink-basin`, seed `9463e970`).
BandUp pairs the serene discipline of Japanese Washi paper and marbled Indigo ink with the structured clarity of IELTS exam preparation. Calm stillness replaces noisy EdTech gradients, pulsing pills, and neon dark-mode glows across both light (Washi paper) and dark (Nocturnal Indigo basin) themes.

---

## Color Tokens

Defined in `client/js/tw-config.js` and `client/css/custom.css`:

| Role | Light Mode (Washi) | Dark Mode (Nocturnal Basin) | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Ground** | `#F3F2EE` (`--washi-base`) | `#060D1A` (`ink-950`) | Page background with subtle organic paper grain (`body::before`) |
| **Primary Ink** | `#0A1A33` (`--indigo-depth`) | `#EEF2F7` | Display headlines, primary buttons (`.btn-ink`), active nav circles, featured card |
| **Ink Current** | `#1E2D4A` (`--ink-current`) | `#D4DFEE` | Secondary headings, active states, gauge mid-stop |
| **Dilute Ink** | `#606D80` (`--dilute-ink`) | `#97A6BC` | Body copy, metadata labels (≥ 4.5:1 contrast) |
| **Feathered Gray** | `#AEB6C2` (`--feathered-gray`) | `#5B6D87` | Placeholders, muted icons, inactive indicators |
| **Mist Hairline** | `#DDE2E8` (`--mist`) | `rgba(174, 182, 194, 0.16)` | 1px dividers, card borders, input strokes |
| **Card Surface** | `rgba(250, 250, 248, 0.78)` | `rgba(11, 22, 42, 0.76)` | Translucent frosted Washi cards (`.card`, `.washi-surface`, `backdrop-filter: blur(10px)`) |
| **Featured Indigo Surface** | `#0A1A33` → `#071326` | `#162E54` → `#0A172D` | Featured landing Writing card & Dashboard Band Estimate card (`.card-indigo`) |

---

## Typography

Loaded via Google Fonts across all 18 HTML pages:

- **Display (`font-display`)**: `Jost` (weights `300`, `400`, `500`, `600`, tracking `-0.02em` on headlines; `0.14em–0.28em` uppercase on navigation and `.meta-label`).
- **Body (`font-body` / `font-sans`)**: `Source Sans 3` (weights `400`, `500`, `600`) for long-form reading passages, essays, and feedback explanations.
- **Measurement (`font-mono`)**: `JetBrains Mono` (`font-variant-numeric: tabular-nums`) strictly for band scores (`7.5`), timers (`40:00`), question indices, and telemetry counts.

---

## Interactive Material & Signature Motion

- **Suminagashi Fluid Ink Engine (`client/js/suminagashi.js`)**: Real-time WebGL GLSL fragment shader (with graceful 2D fallback) rendering painterly triple domain-warped FBM marbled indigo currents, translucent watercolor washes, handmade Washi paper grain, a glossy elliptical ink pool with branching dendritic trails, and organic feathered chrysanthemum blooms gliding continuously in an autonomous water stream (no pointer or click interference). Supports five variants (`hero`, `ambient`, `auth`, `indigo`, `chrysanthemum`) plus `mountAmbientSuminagashi()` for a full-viewport background behind Dashboard, all study modules, and Admin pages. Crossfades seamlessly when `html.dark` toggles, pauses off-screen via `IntersectionObserver`, and renders a serene still frame under `prefers-reduced-motion: reduce`.
- **Theme Transition (`client/js/theme.js`)**: Circular View Transitions API ripple expanding from the theme toggle button.

---

## Core Components & Layout

- **Left Vertical Rail (`client/index.html`, `client/js/shell.js`, `client/js/admin-shell.js`)**: Fixed translucent architectural rail (`212px` landing / `256px` app & admin) with circular BandUp crest, circular solid-indigo active icon badges, hairline inactive icons, and a focused footer (theme toggle on the landing page; admin shortcut and log out in the workspace — no decorative mini-canvases). Collapses to a crisp sticky topbar + slide-out drawer on mobile.
- **Buttons**: `.btn-ink` (solid Indigo Depth in light / Paper White in dark, uppercase tracked `Jost`, `6px` radius) and `.btn-washi` (hairline bordered paper surface).
- **Inputs**: `.input-ink` & `.admin-input` with 1px Mist borders deepening to Primary Ink on focus (no neon rings).
- **Band Gauge (`client/js/gauge.js`)**: Semicircular 0–9 arc using Suminagashi ink stops and tabular `Jost` numeral readout.
- **Browser Surfaces**: Themed `::selection`, `caret-color`, `:focus-visible`, `text-underline-offset`, and slim custom scrollbars.

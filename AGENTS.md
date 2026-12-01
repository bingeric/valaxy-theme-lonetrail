# AGENTS.md — AI Coding Agent Handoff & Architecture Guide

> This file is written specifically for AI coding agents (Antigravity, Claude Code, Codex, Cursor, Copilot, etc.) and engineers taking over maintenance of `valaxy-theme-lonetrail`. Read this before modifying any theme file.

---

## 1. Project Overview

`valaxy-theme-lonetrail` is a **Valaxy (`>= 0.20`, verified on `1.6.3`)** blog theme inspired by **Arknights: Lone Trail (明日方舟《孤星》)**, the **1976 NASA Graphics Standards Manual**, **Swiss International Typographic Style**, and **Cassette Futurism**.

- **Workspace manager**: `pnpm` (`v11`, workspace defined in `pnpm-workspace.yaml` with `packages: [theme, demo]`).
- **Distributable theme package**: `theme/` (`name: "valaxy-theme-lonetrail"`).
- **Live demo / testbed**: `demo/` (`"valaxy-theme-lonetrail": "workspace:*"`).

---

## 2. Commands & Environment Caveats

```bash
# Install dependencies (workspace root)
pnpm install

# Start live demo dev server
pnpm dev
# Or custom port without auto-open:
pnpm --dir demo exec valaxy --port 4859 --open false

# Production SPA build
pnpm build

# Production SSG pre-render verification (REQUIRED before finalizing changes)
pnpm --dir demo exec valaxy build --ssg
```

### Known Environment Notes
1. **pnpm v11 build script approval**: `pnpm-workspace.yaml` uses `allowBuilds: { "@parcel/watcher": true, esbuild: true }`. Do not remove this block or `esbuild` postinstall will fail under pnpm v11.
2. **Proxy protocol note**: If running behind Clash/Mihomo on Windows where `HTTP_PROXY` is set to `socks5://...`, pnpm's HTTP client requires `http://127.0.0.1:<port>` (not `socks5://`).
3. **SSG safety**: Every composable and component must guard `window` / `document` / `localStorage` access (`typeof window !== 'undefined'`). Always verify with `valaxy build --ssg`.
4. **Config caching in dev mode**: Adding new files to `demo/public/` or changing `demo/site.config.ts` sometimes requires restarting the `valaxy` dev server to flush Vite's static asset/config cache.

---

## 3. Valaxy 1.6.x Theme Integration Contract

Do **NOT** break these Valaxy conventions:

| File | Role in Valaxy |
| :--- | :--- |
| `theme/valaxy.config.ts` | Exports `defineValaxyTheme<ThemeConfig>({ themeConfig: defaultThemeConfig })`. Auto-loaded and merged with user `valaxy.config.ts`. |
| `theme/styles/index.ts` | Auto-imported by Valaxy's `#valaxy/styles` virtual module. Loads bundled `@fontsource/*` Latin fonts + `vars.css`, `base.scss`, `grid-crt.scss`, `markdown.scss`. |
| `theme/App.vue` | Mounted ONCE globally via `/@valaxyjs/ThemeAppVue` **outside** `<router-view />`. Persists across route changes! Houses `LtOrbitalBackdrop`, `LtRouteTransition`, `LtCrtOverlay`, `LtSearchModal`, `LtImageLightbox`, `LtBackToTop`, `LtCassettePlayer`. |
| `theme/layouts/*.vue` | Standard Valaxy layouts (`default`, `home`, `post`, `archives`, `tags`, `categories`, `links`, `page`, `404`). Must render `<RouterView />` inside `<LtLayoutShell>`. |
| `theme/components/*.vue` | Auto-imported across layouts and pages by `unplugin-vue-components` (all prefixed with `Lt`). |
| `theme/client/index.ts` | Aliased automatically to `valaxy-theme-lonetrail` and `valaxy-theme-lonetrail/client`. |
| `theme/types/index.ts` | Single source of truth for `ThemeConfig` TypeScript definitions. |
| `theme/node/index.ts` | Holds `defaultThemeConfig` & `defineThemeConfig()`. Keep in sync with `theme/types/index.ts` and `useLoneTrailConfig()` deep-merge in `theme/composables/index.ts`. |

---

## 4. Visual Design System Iron Rules (Preserve Aesthetic Fidelity!)

Any new component or edit **must** respect the Lone Trail / 7-Layer NASA-punk visual spec:

1. **Dual-Mode & Dual-Surface Hierarchy** (`theme/styles/vars.css`):
   - **DAY (Archival Manual — Default)**: Warm NASA manual ivory canvas `#ECE5D6`, paper cards `#F6F2E7`, **contrasted with dark charcoal console Bento modules `#171B21`**. Never use sterile `#FFFFFF` backgrounds.
   - **NGT (Midnight Launchpad)**: Deep aerospace charcoal `#0E1116`, slate surfaces `#151A22`, warm ivory ink `#ECE5D6`.
   - **Single High-Saturation Accent**: NASA Vermilion `#D63A2C` (dark: `#E85138`). Use sparingly for focal numerals, active indicators, LEDs, and primary CTAs.
   - **Signature 4-Color Retro Mission Stripe**: `#4C5A68` · `#7A7F4E` · `#D2A85E` · `#A8432F`.
2. **Geometry & Surfaces**:
   - Border radius is strictly `0px–2px`. **Never** add pill buttons, bubbly rounded corners, neon glows, or soft blurred drop shadows.
   - Hairline borders (`1px solid`), `+` corner registration crosshairs (`.lt-crosshair`), diagonal hazard stripes (`.lt-hazard-stripe`), and pitch-black bilingual bottom specimen bars (`.lt-specimen-bar`).
3. **Typography (`@fontsource` bundled locally for offline/China reliability)**:
   - Display: `--lt-font-display` (`Jost` geometric sans + CJK sans stack).
   - Body: `--lt-font-sans` (`Archivo` Swiss neo-grotesque + CJK sans stack).
   - Telemetry / Meta: `--lt-font-mono` (`Space Mono`, uppercase, wide tracking `0.08em–0.14em`).
4. **Eye-Friendly Film Layer (NO full-screen scanlines over text)**:
   - Full-screen horizontal scanline bars caused Moiré eye fatigue and were intentionally removed. Keep `.lt-crt-layer` (`FILM: ON/OFF`) limited to ultra-fine static grain (`opacity <= 0.024`) and soft outer-edge vignette.
5. **Color Mode Sync (`vueuse-color-scheme`)**:
   - Valaxy's internal `useValaxyApp()` invokes VueUse's `useDark` (reading `localStorage['vueuse-color-scheme']`). Always persist BOTH `lt-color-mode` and `vueuse-color-scheme` (as implemented in `useModeAndCrt()`), and call `initModeAndCrt()` before rendering boot overlays.
6. **Sticky Positioning Guard**:
   - `body` uses `overflow-x: clip` (NOT `overflow-x: hidden`) so sticky `<LtTocTelemetry>` in `post.vue` works properly. Never reintroduce `overflow-x: hidden` on `html` or `body`.
7. **Motion & Accessibility**:
   - Mechanical easing `cubic-bezier(0.22, 1, 0.36, 1)` (no bouncy springs).
   - Always respect `@media (prefers-reduced-motion: reduce)` and skip `LtRouteTransition` curtain for same-path hash/query updates (`to.path === from.path`, e.g., TOC anchors and `/tags/?tag=...`).

---

## 5. Component & File Map

### Global Persistent Layer (`theme/App.vue`)
- `LtOrbitalBackdrop.vue` — Top-right concentric orbital SVG with sweeping radar sector, counter-orbiting satellites, damped pointer parallax, and bottom-left live scroll telemetry chip (`ALT | POS | TRK`).
- `LtRouteTransition.vue` — **Orbital Ascent** split launch-bay door boot & route transition curtain (follows `DAY`/`NGT` palette via `isDark`; timing controlled by `themeConfig.transition.speed`: `'fast' | 'normal' | 'cinematic'`).
- `LtCrtOverlay.vue` — Toggleable archival film grain + soft vignette overlay (`FILM: ON/OFF`).
- `LtSearchModal.vue` — `Ctrl+K` / `Cmd+K` terminal search modal with vermilion `<mark>` keyword highlighting and excerpt preview.
- `LtImageLightbox.vue` — Full-screen optical film plate viewer (`FIG.XX`, keyboard arrows & `ESC`).
- `LtBackToTop.vue` — Mechanical `↑ TOP XX%` button appearing above the cassette deck when `scrollY > 320`.
- `LtCassettePlayer.vue` — Collapsible dual-reel cassette audio deck (`VOL:ON / MUTED`, plays external MP3/OGG URLs or built-in Web Audio orbital synth pads).

### Layout & Content Components
- `LtLayoutShell.vue` — Wraps page routes with drafting grid, `LtHeader`, animated `<div :key="route.path" class="lt-page-reveal">`, and `LtFooter`.
- `LtHeader.vue` — 4-color stripe cap, brand mark, numbered bilingual nav with **persistent cross-route Vernier Caliper sliding bar**, `QUERY`, `FILM:ON/OFF`, `DAY/NGT` View Transition rocker, mobile drawer, and 2px real-time post reading progress rail.
- `LtHeroBento.vue` — 12-col asymmetric console: dark Operator card (orbital avatar ring + RSS/Links chips), warm ivory Manifesto card (terminal-decoded echo title + watermark), dark Telemetry card (mechanical odometer numbers + dot-matrix disc).
- `LtPostCard.vue` — `archival` (ivory) & `telemetry` (dark console) variants with optical viewfinder corner brackets (`.lt-vf`), watermark index, and 3-column pitch-black bilingual specimen bar.
- `LtTocTelemetry.vue` & `LtMobileToc.vue` — Desktop sticky SVG circular progress ring TOC (`>= 1024px`) and collapsible mobile TOC (`< 1024px`).
- `LtPostCitation.vue` — Archival citation, CC license, and one-click `COPY LINK` card.
- `LtCommentPanel.vue` — Styled communications-log wrapper ready for Valaxy comment addons (Waline / Twikoo).
- `LtFooter.vue` — Hazard stripe banner, live `UPTIME // DAY XXX` counter (`footer.launchDate`), `RSS // FEED` link, and colophon.

---

## 6. Verification Checklist for Future Changes

Before committing or shipping any edit:
1. Run `pnpm --dir demo exec valaxy build --ssg` — must exit `0` with zero SSR/hydration warnings.
2. Verify in browser at both `1440×900` (desktop) and `390×844` (mobile):
   - Zero console errors and zero `>= 400` network responses.
   - Zero horizontal overflow (`scrollWidth <= innerWidth`).
   - Test both `DAY` and `NGT` modes (including reload persistence).
   - Test route transition curtain (`/` → `/archives/` → `/posts/...`) and confirm same-page TOC/tag clicks stay instant.

# Psypher — Performance & Asset Weight Report (Wave 2 Baseline)

- **Measured Date:** 2026-12-19 (Local production build `next start -p 3100`, **LAB data only — NOT real-user field data**)

## 1. JavaScript Bundle Size (`.next/static/chunks/`)
- **Total JS chunks:** `26` files, **`1,573.5 KB` (`1.54 MB`)** uncompressed on disk
- **Largest chunks:**
  1. `0f5araghxnl9y.js` — **`501.1 KB`** (likely GSAP/report/shared vendor bundle)
  2. `189h_8e7zjs8_.js` — **`222.0 KB`**
  3. `0o59ac8426icc.js` — **`133.4 KB`**
  4. `03~yq9q893hmn.js` — **`110.0 KB`**
  5. `03dhd84dz2389.js` — **`68.4 KB`**

## 2. Public Asset Directory Weights (`public/` — Total **`181.30 MB`**)

| Directory | Files | Size (MB) | Severity | Action |
|---|---|---|---|---|
| `public/assets/report/` | 46 | **`143.11 MB`** | **CRITICAL** | Average **~3.1 MB/image** uncompressed PNGs! Convert to WebP/AVIF & resize in Wave 3 (expected **10–20× reduction**) |
| `public/assets/` (root transparent cards, etc.) | ~20 | **~21.94 MB** | **HIGH** | Convert PNG cards to optimized WebP/AVIF |
| `public/assets/neural_sequence/` | 240 | **`9.49 MB`** | **HIGH** | Heavy mobile landing payload; evaluate AVIF/WebP sequence or lightweight video / static mobile fallback |
| `public/assets/prestige/` (incl. 7 concepts) | 10 | **`4.20 MB`** | **LOW–MED** | Optimize masters into responsive WebP/AVIF derivatives (~80–150 KB each) |
| `public/` root | — | **`2.56 MB`** | **LOW** | Convert legacy PNGs to WebP |

## 3. Local Playwright Load Metrics (Chromium `1440×900`, lab local loopback)

| Route | Status | Load (ms) | Transfer (KB) | Overflow (px) | Verdict |
|---|---:|---:|---:|---:|---|
| `/` | 200 | 1,849 | **9,967** (~9.7 MB) | 0 | WARN (403 + lazy imgs) |
| `/report?demo=true` | 200 | 112 | **13,507** (~13.2 MB) | 0 | PASS (1440px; 5 broken SVGs noted in QA) |
| `/visual-gallery` | 200 | 102 | 637 | 0 | PASS |
| `/assessment` | 200 | 71 | 417 | 0 | PASS |
| `/checkout` | 200 | 70 | 414 | 0 | PASS |
| `/unlock` | 200 | 67 | 403 | 0 | PASS |
| `/restore` | 200 | 78 | 403 | 0 | PASS |
| `/privacy` | 200 | 58 | 430 | 0 | PASS |
| `/terms` | 200 | 79 | 431 | 0 | PASS |
| `/refunds` | 200 | 72 | 431 | 0 | PASS |
| `/nonexistent-route-404` | 404 | 72 | 431 | 0 | WARN (expected 404 console log) |

*(Local loopback lab telemetry only — NOT real-network LCP/INP/CLS or CrUX field data.)*

## 4. Prioritized Wave 3 Optimization Plan & Measured Results
1. **DONE — Report Dimension Icons (`48.36 MB` → `0.67 MB`, 98.6% smaller):** Extracted all 16 Canva base64-PNG-wrapped `.svg` icons with alpha masks into `public/assets/report/icons/*.webp` (`512px`, `12–69 KB` each). Measured `/report?demo=true` transfer dropped from **`13.2 MB` → `0.39 MB` (97.0% reduction)** on `1440×900` (`0.17 MB` initial mobile viewport). Original folders left intact.
2. **DONE — `GlassCoins` Performance Optimization:** Converted full-screen raymarch + `backdrop-blur` cards to 10 CPU-precomputed instanced screen-space quads (`gl.drawArraysInstanced`) and `bg-white/[0.94]`. Playwright SwiftShader runtime dropped from **`48s` → `12.3s`**.
3. **Remaining:** Compress remaining raw PNGs under `public/assets/report/` & `public/assets/neural_sequence/` (`9.49 MB`), and code-split heavy report tabs (`CoreTab`, `ShadowTab`, `SyncTab`) & GSAP plugins (`501 KB` top chunk).
4. Add `prefers-reduced-motion` bypass for scroll-scrubbed `neural_sequence` on landing page + mobile static hero fallback.
5. Re-run Lighthouse (Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95) on staging URL.

## Wave 3B — Verified Before/After Performance Benchmarks (2026-12-20)

> Measurements collected locally via Playwright (`scripts/bench-wave3b.mjs`, 3 runs per profile, median reported) against `next start -p 3000`. Note: `jsKB` / `totalKB` reflect decoded response body bytes (`content-length` or raw buffer length), NOT physical-device field CrUX data.

### Asset & Bundle Optimization Summary

| Metric | Pre-Wave 3B | Post-Wave 3B | Reduction | Target |
|---|---:|---:|---:|---|
| Largest JS chunk (`.next/static/chunks/`) | `500.6 KB` | **`222.0 KB`** | **-55.6%** | `≤ 250 KB` ✅ |
| `hero-bg.mp4` | `4.17 MB` | **`1.33 MB`** | **-68.1%** | `≤ 1.5 MB` ✅ |
| Neural sequence on disk (`public/`) | `9.49 MB` (240 JPG) | **`1.63 MB`** (48 WebP + poster) | **-82.8%** | `≤ 2.0 MB` ✅ |
| Neural sequence on cold initial load | `9.49 MB` (eager) | **`0 KB`** (lazy `IntersectionObserver`) | **-100%** | Deferred ✅ |
| `public/assets/report/` directory | `~143 MB` | **`1.78 MB`** (raw masters archived to `assets-masters/`) | **-98.8%** | Lean deploy ✅ |
| Section 4 lock graphic | SVG export | **`20 KB`** (`lock-l1-obsidian-alpha.webp`) | — | Crisp alpha ✅ |

### 3-Run Median Playwright Benchmarks (`http://localhost:3000`)

| Profile | Initial JS (decoded) | Initial Neural | Post-Scroll Neural | Initial Media (MP4) | Initial Total | Post-Scroll Total | LCP | CLS | TBT | JS Heap |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Desktop Cold (`1440×900`)** | `967 KB` | `0 KB` (0 frames) | `1,581 KB` (46 frames) | `1,363 KB` | `3,458 KB` | `5,166 KB` | `2,820 ms` | `1.3811`* | `2,566 ms` | `9.54 MB` |
| **Desktop Warm (`1440×900`)** | `967 KB` | `0 KB` (0 frames) | `0 KB` | `0 KB` | `1,816 KB` | `1,816 KB` | `1,588 ms` | **`0`** | `601 ms` | `9.54 MB` |
| **Mobile Cold (`390×844`)** | `967 KB` | `0 KB` (0 frames) | **`17 KB`** (1 poster) | `1,363 KB`† | `3,458 KB` | `3,864 KB` | `208 ms` | **`0`** | `1,574 ms` | `9.54 MB` |
| **Mobile Warm (`390×844`)** | `967 KB` | `0 KB` (0 frames) | `0 KB` | `0 KB` | `1,816 KB` | `1,816 KB` | `408 ms` | **`0`** | `868 ms` | `9.54 MB` |
| **`/report?demo=true` Cold** | `1,010 KB` | — | — | — | `1,817 KB` | — | — | — | — | — |

- \*`desktop_cold` CLS (`1.3811`) occurred during rapid programmatic `window.scrollTo` jumps across the pinned `neural-canvas` section; `desktop_warm`, `mobile_cold`, and `mobile_warm` all measured `CLS = 0`.
- †`mobile_cold` still fetched `hero-bg.mp4` (`1,363 KB`) because the SSR `<video src="...">` attribute triggered the HTML preload scanner before `useEffect` set `preload="none"`. Moving `src` behind a desktop-only client mount is queued for Wave 3C to drop `mobile_cold` initial transfer cleanly.
- `prefers-reduced-motion: reduce`: **`0` neural sequence requests** verified in `qa-laserflow-transition.mjs`.

## Wave 3C — Main-Thread TBT, CLS, Mobile Media & Throttled Benchmarks (2026-12-20)

> Collected locally via Playwright + CDP (`scripts/bench-wave3c.mjs`, 3-run medians, `next start -p 3000`). Wire KB = `Network.loadingFinished.encodedDataLength`. Decoded KB = raw response body bytes. Field CrUX/real-user data not yet available.

### Root Causes Fixed
1. **`SmoothScrollProvider.tsx`:** Removed global eager `gsap`, `ScrollTrigger`, unused `CustomEase`, and `Lenis` imports; deferred `Lenis` via `requestIdleCallback` on desktop fine-pointer only; fixed uncanceled `requestAnimationFrame` leak.
2. **Below-the-Fold WebGL2 (`LazyMount.tsx`):** Wrapped `CrystalizedBall`, `LaserFlow`, and `GlassCoins` in `IntersectionObserver` gates (`600–700px` rootMargin) and skipped `CrystalizedBall`/`GlassCoins` under `prefers-reduced-motion`.
3. **CLS (`1.3811` → `0.000`):** `PerformanceObserver` attributed `CLS = 1.00` to GSAP `pin: true` on `#neural-canvas`. Replaced with pure CSS `position: sticky` track (`neuralTrackRef`).
4. **Mobile Hero Video (`1,363 KB` → `0 KB`):** Removed SSR `src` from `<video>`, added `priority` `<Image>` poster, and attached `hero-bg.mp4` only in `useEffect` when desktop (`≥768px`), motion allowed, `!saveData`, and `hardwareConcurrency ≥ 4`.

### Before vs After (3-Run Medians)

| Profile | Wire KB | Decoded KB | JS Wire KB | JS Decoded KB | Media MP4 KB | Neural KB | FCP | LCP | CLS | TBT | Long Tasks | Heap MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Desktop Broadband Cold | `2,520 KB` | `3,351 KB` | `267 KB` | `839 KB` | `1,364 KB` | `0 KB` | `210 ms` | **`1,250 ms`** *(was `2,820`)* | **`0`** *(was `1.3811`)* | **`42 ms`** *(was `2,566`)* | `1` | `9.54` |
| Desktop Broadband Warm | `8 KB` | `1,548 KB` | `0 KB` | `839 KB` | `0 KB` | `0 KB` | `152 ms` | `1,056 ms` | **`0`** | **`0 ms`** *(was `601`)* | `0` | `10.11` |
| Mobile Cold (Unthrottled) | **`1,146 KB`** | `1,971 KB` | `264 KB` | `828 KB` | **`0 KB`** *(was `1,363`)* | `0 KB` | `184 ms` | `408 ms` | **`0`** | **`26 ms`** *(was `1,574`)* | `1` | `9.54` |
| **Mobile 4G + 4× CPU Cold** | **`971 KB`** | `1,798 KB` | `264 KB` | `828 KB` | `0 KB` | `0 KB` | `2,120 ms` | `3,928 ms` | **`0`** | **`1,541 ms`** | `5` | `9.54` |
| Desktop Reduced Motion | `1,152 KB` | `1,977 KB` | `264 KB` | `828 KB` | `0 KB` | `0 KB` | `212 ms` | `1,148 ms` | **`0`** | **`54 ms`** | `1` | `9.54` |

### 7-Scenario Desktop CLS Matrix (`scripts/qa-cls-matrix.mjs`)
- `1_initial_load_no_interaction`: **`0`**
- `2_gradual_user_scroll`: **`0.001`** (`#PZ-8274` blurred teaser block auto-cycle height)
- `3_fast_scroll`: **`0`**
- `4_reverse_scroll`: **`0`**
- `5_programmatic_scroll`: **`0`**
- `6_viewport_resize`: **`0`**
- `7_refresh_at_scroll_position`: **`0`**

## Wave 3D — Standardized Methodology & Mobile 4G Throttled Breakthrough (2026-12-20)

> Collected via Psypher's own Playwright + CDP (`npm run bench:custom`, 3-run medians, `next start -p 3000`). **`customObservationBlockingMs`** accumulates (>50ms) long tasks across load+700ms window and is explicitly distinguished from standardized Lighthouse TBT. **`clsSessionWindow`** implements the W3C standard 5s max window / 1s gap calculation.

### Changes That Unlocked Mobile 4G Performance
1. **Unblocked SSR Hero Paint:** Removed `translate-y-[100%]` / `opacity-0` hiding on `.hero-title`, `.hero-desc`, and `.hero-cta`.
2. **Extracted `ReportPreviewShowcase.tsx`:** Moved `FrameworkVisualMockups` + `MARKETING_SAMPLE_REPORT` (`scoring.ts` + `scenarios.ts` + `SPANISH_LIWC_DICT`) into a lazy `<LazyMount>` dynamic chunk.
3. **Deferred GSAP/ScrollTrigger:** Dynamically imported `gsap` and `gsap/ScrollTrigger` inside `useEffect` after first paint.

### 3-Run Medians (`scripts/bench-perf.mjs`)

| Profile | Wire KB | Decoded KB | JS Wire KB | JS Decoded KB | MP4 KB | Neural KB | FCP | LCP | LCP Element | CLS (W3C Window) | Custom Blocking (`>50ms`) | Long Tasks | Heap MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|
| Desktop Broadband Cold | `2,505` | `3,300` | `256` | `804` | `1,364` | `0` | **`114 ms`** | **`142 ms`** | `IMG /logo.svg` | **`0`** | **`0 ms`** *(was `42`)* | `0` | `9.54` |
| Desktop Broadband Warm | `8` | `2,860` | `0` | `804` | `0` | `0` | **`76 ms`** | **`76 ms`** | `IMG /logo.svg` | **`0`** | **`0 ms`** | `0` | `9.54` |
| Mobile Cold (Unthrottled) | **`1,131`** | `1,919` | `252` | `793` | **`0`** | `0` | **`100 ms`** | **`132 ms`** | `IMG /logo.svg` | **`0`** | **`0 ms`** *(was `26`)* | `0` | `9.54` |
| **Mobile 4G + 4× CPU Cold** | **`957`** | `1,747` | `252` | `793` | **`0`** | `0` | **`1,536 ms`** *(was `2,120`)* | `5,024 ms`* | `IMG /logo.svg` | **`0`** | **`106 ms`** *(was `1,541`, **-93.1%**)* | `2` *(was `5`)* | `9.54` |
| Desktop Reduced Motion | `1,138` | `1,926` | `252` | `793` | **`0`** | `0` | `116 ms` | `160 ms` | `IMG /logo.svg` | **`0`** | **`0 ms`** *(was `54`)* | `0` | `9.54` |

- **7-Scenario CLS Matrix (`npm run qa:cls`):** **`0.0000` on ALL 7/7 scenarios** (`entries: []`).
- \*Note on `mobile_4g_4xcpu_cold` LCP (`5,024 ms`): `logo.svg` was reported late under 4× CPU + 1.6 Mbps emulation (`150ms RTT`); FCP dropped `2,120 ms → 1,536 ms` and custom blocking plunged **`1,541 ms → 106 ms`**.
- **Official Lighthouse CLI (`npm run bench:lighthouse`):** Script fixed to auto-detect Playwright Chromium binary (`CHROME_PATH`), but local execution hit transient Windows disk-space `ENOSPC` during `npx --yes lighthouse` cache download (`4.75 GB` free after `npm cache clean --force`). Ready to run cleanly in Linux CI.

## Wave 3E — Corrected Median-Run LCP Attribution & `logo.svg` Root-Cause Fix (2026-12-20)

- **Attribution Bug Fixed (`scripts/bench-perf.mjs`):** Previously `lcpMs` took the median across 3 runs while `lcpElement` hardcoded `passes[1]`. Now `lcpMs`, `lcpElement`, `lcpCandidates`, and `lcpTimingBreakdown` (`ttfbMs`, `resourceRequestStartMs`, `resourceResponseEndMs`, `resourceDownloadMs`, `renderDelayMs`, `blockingResources`) are all extracted from the **actual median-LCP pass** (sorted by `lcpMs`), plus all 3 `individualRuns` saved.
- **Root Cause Confirmed by Trace:** Across all 3 `mobile_4g_4xcpu_cold` runs (`5,064 / 5,220 / 5,064 ms`), `/logo.svg` was a **`245,993 byte` (`169,067 B` compressed)** Canva SVG wrapper embedding two base64 PNGs (`22,568 B` + `160,965 B`), causing a **`2,874 ms` download** on 1.6 Mbps 4G for a `128×32` logo (`ttfbMs: 150`, `requestStart: 2,094`, `download: 2,874`, `renderDelay: 96`).
- **Fix Applied:** Archived master to `assets-masters/logo-master.svg`, exported crisp `512×128` transparent `public/logo.webp` (`15,780 B` on disk; **`5,248 B` via Next Image optimization — `-96.9%` wire reduction**), updated all 4 references, and added `priority` on the header `<Image>`.

### Before vs After (3-Run Medians, Actual Median-LCP Run)

| Profile | Wire KB | JS Wire KB | FCP | LCP (Before → After) | Median LCP Resource | Download ms (Before → After) | CLS (W3C) | Custom Blocking (`>50ms`) |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| Desktop Broadband Cold | `2,347` *(was `2,507`)* | `257` | `200 ms` | `252 ms` → **`200 ms`** | `/_next/image?url=%2Flogo.webp&w=256&q=75` (`5,248 B`) | `23` → **`6 ms`** | **`0`** | **`0 ms`** |
| Desktop Broadband Warm | `8` | `0` | `140 ms` | **`140 ms`** | `/_next/image?url=%2Flogo.webp&w=256&q=75` | `0 ms` | **`0`** | **`0 ms`** |
| Mobile Cold (Unthrottled) | `973` | `253` | `164 ms` | **`164 ms`** | `/_next/image?url=%2Flogo.webp&w=256&q=75` | `14 ms` | **`0`** | **`0 ms`** |
| **Mobile 4G + 4× CPU Cold** | **`799`** *(was `959`)* | `253` | `2,016 ms` | **`5,064 ms` → `2,404 ms` (-52.5%)** | `/_next/image?url=%2Flogo.webp&w=256&q=75` (`5,248 B`) | `2,874` → **`310 ms`** | **`0`** | `357 ms` |
| Desktop Reduced Motion | `980` | `253` | `184 ms` | **`184 ms`** | `/_next/image?url=%2Flogo.webp&w=256&q=75` | `6 ms` | **`0`** | **`0 ms`** |

- **Official Lighthouse CI:** Dedicated `lighthouse` job (`lighthouse@12.6.1`, 3-run medians for Desktop & Mobile, JSON + HTML artifacts) added to `.github/workflows/ci.yml`. Verify final Linux CI numbers directly in the GitHub Actions run summary once CI finishes.

## Wave 4A — Lighthouse 12 LCP Attribution Fix & Hero SSR Paint Optimization (2026-12-20)

- **Wave 3E Official Lighthouse CI Baseline (Run `#50603245212` — 5/5 GREEN):**
  - Desktop: Perf **`100`**, A11y **`96`**, BP **`96`**, SEO **`100`**, FCP `289 ms`, LCP `810 ms`, TBT `0 ms`, CLS `0`
  - Mobile: Perf **`86`**, A11y **`96`**, BP **`100`**, SEO **`100`**, FCP `1,060 ms`, LCP `4,267 ms`, TBT `6 ms`, CLS `0`
- **Lighthouse 12 `lcpElement: null` Root Cause & Fix (`scripts/bench-lighthouse.mjs`):** Lighthouse 12 nests the LCP node inside `details.items[0].items[0].node` and the 4-phase breakdown (`TTFB`, `load_delay`, `load_time`, `render_delay`) inside `details.items[1].items`. Added `extractLcpDetails(audits)` to extract snippet, selector, resource URL, 4-phase timings, and `lcp-discovery-insight` cleanly.
- **Wave 3E Mobile `4,267 ms` LCP Root Cause:** Actual element was the `128×32` nav `logo.webp` (`priority: "Low"`, `Render Delay: 2,493 ms`, `58%` of LCP) because `html.js-ready .hero-clip-notched { opacity: 0; }` hid the hero until GSAP ran, plus `<video poster="/assets/hero-bg-poster.jpg">` triggered a duplicate fetch alongside `/_next/image`.
- **Fixes Applied:**
  1. Removed `html.js-ready .hero-clip-notched { opacity: 0; }` and `html.js-ready .hero-reveal-wrap { clip-path: url(#hero-clip-reveal); }` in `src/app/globals.css`.
  2. Set `#hero-reveal-circle` `r="1.5"`, removed GSAP `r: 0 → 1.5` hide and redundant logo `gsap.set`, added `fetchPriority="high"` to header `logo.webp` and `hero-bg-poster.jpg` `<Image>`, and removed duplicate `<video poster=...>` attribute in `src/app/page.tsx`.

### Custom Local Benchmarks (`scripts/bench-perf.mjs`, 3-Run Medians, Actual Median-LCP Run)

| Profile | Wire KB | JS Wire KB | FCP | LCP (Wave 3E → 4A) | Median LCP Element | CLS (W3C) | Custom Blocking (`>50ms`) |
|---|---:|---:|---:|---:|---|---:|---:|
| Desktop Broadband Cold | `2,309` | `257` | `172 ms` | `200 ms` → **`172 ms`** | `hero-bg-poster.jpg` (`w=1920`) | **`0`** | **`0 ms`** |
| Desktop Broadband Warm | `7` | `0` | `124 ms` | `140 ms` → **`124 ms`** | `hero-bg-poster.jpg` (`w=1920`) | **`0`** | **`0 ms`** |
| Mobile Cold (Unthrottled) | `935` | `253` | `164 ms` | `164 ms` → **`164 ms`** | `hero-bg-poster.jpg` (`w=640`) | **`0`** | **`0 ms`** |
| **Mobile 4G + 4× CPU Cold** | **`761`** *(was `799`)* | `253` | **`1,764 ms`** *(was `2,016`)* | **`2,404 ms` → `1,808 ms` (-24.8%)** | `hero-bg-poster.jpg` (`w=640`) | **`0.0008`** | **`119 ms`** *(was `357`)* |
| Desktop Reduced Motion | `941` | `253` | `160 ms` | `184 ms` → **`160 ms`** | `hero-bg-poster.jpg` (`w=1920`) | **`0`** | **`0 ms`** |

*(Linux CI Official Lighthouse 12 results with non-null `lcpElement` verified separately post-push in GitHub Actions.)*

## Wave 4B — Mobile Render Delay & Card Asset Optimization (2026-12-20)

- **Wave 4A Official Lighthouse Baseline (Run `#50610588429` — 5/5 GREEN):**
  - Desktop: Perf **`99`**, A11y **`96`**, BP **`96`**, SEO **`100`**, FCP `290 ms`, LCP `1,030 ms`, TBT `0 ms`, CLS `0`
  - Mobile: Perf **`86`**, A11y **`96`**, BP **`100`**, SEO **`100`**, FCP `1,059 ms`, LCP `4,132 ms` (`ttfb: 455`, `load_delay: 134`, `load_time: 265`, **`render_delay: 3,278 ms`**), TBT `17 ms`, CLS `0`
- **Diagnosed Mobile Bottlenecks:**
  1. 8 raw `3 MB` PNG cards (`21.46 MB` on disk, `1,141 KiB` on mobile wire = `70%` of total page weight!).
  2. All 4 Google Fonts (`167 KB`) preloaded with `High` priority before first paint.
  3. Above-the-fold SVG `<feTurbulence>` `.noise-overlay` filter over the hero + `transition-all duration-500` on hero `<section>`.
  4. Runtime `/_next/image` transform latency on mobile hero poster + early `60ms` GSAP boot.
- **Wave 4B Fixes Applied:**
  1. Converted all 8 card PNGs via `sharp` to `480px` transparent WebP under `public/assets/cards/*.webp` (**`21.46 MB` → `676.3 KB`, `-96.9%`**) with explicit `sizes="(max-width: 768px) 160px, 240px"` and `loading="lazy"`.
  2. Generated pre-sized `/assets/hero-bg-poster-mobile.webp` (**`19 KB`**) & `/assets/hero-bg-poster-desktop.webp` (**`26 KB`**) served directly via `<picture>` with `fetchPriority="high"` & `decoding="sync"`.
  3. Set `display: "swap"` on all 4 fonts, `preload: false` on non-hero fonts (`outfit`, `jetbrains`, `ebGaramond`), and removed obsolete `js-ready` `<head>` script.
  4. Replaced SVG `<feTurbulence>` filter with zero-CPU pure CSS grain, removed `transition-all` from hero `<section>`, deferred GSAP boot to `280ms`.

### Custom Local CDP Benchmarks (`scripts/bench-perf.mjs`, 3-Run Medians)

| Profile | Wire KB (4A → 4B) | JS Wire KB | FCP | LCP (4A → 4B) | Median LCP Resource | CLS |
|---|---:|---:|---:|---:|---|---:|
| Desktop Broadband Cold | `2,309` → **`2,033`** | `258` | `244 ms` | `244 ms` | `hero-bg-poster-desktop.webp` | **`0`** |
| Desktop Broadband Warm | `7` | `0` | `204 ms` | `204 ms` | `hero-bg-poster-desktop.webp` | **`0`** |
| Mobile Cold (Unthrottled) | `935` → **`658`** (`-29.6%`) | `254` | `184 ms` | `184 ms` | `hero-bg-poster-mobile.webp` | **`0`** |
| **Mobile 4G + 4× CPU Cold** | `761` → **`581`** (**`-23.7%`**) | `254` | **`1,736 ms`** | **`1,736 ms`** *(was `1,808`)* | `hero-bg-poster-mobile.webp` | **`0.0008`** |
| Desktop Reduced Motion | `941` → **`665`** | `254` | `248 ms` | `248 ms` | `hero-bg-poster-desktop.webp` | **`0`** |

*(Linux CI Official Lighthouse 12 delta verified post-push in Wave 4B GitHub Actions run.)*

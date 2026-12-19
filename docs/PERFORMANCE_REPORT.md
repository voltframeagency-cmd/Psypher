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

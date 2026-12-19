# Psypher — Master Project Status

- **Updated:** 2026-12-19
- **Repository:** `https://github.com/voltframeagency-cmd/Psypher`
- **Active Wave 2 Branch:** `feat/wave2-prestige-hardening` (branched from `feat/production-hardening-wave1` `95cc6e0`)
- **`master` Branch:** Untouched at `31ec6e3`
- **Allowed Statuses:** `NOT_STARTED` | `IN_PROGRESS` | `IMPLEMENTED` | `VERIFIED_LOCAL` | `VERIFIED_STAGING` | `VERIFIED_PRODUCTION` | `BLOCKED` | `DEFERRED` | `FAILED`

> Progress tracked strictly by completed acceptance criteria, never arbitrary percentages.

| Task ID | Workstream / Description | Priority | Owner | Status | Evidence | Remaining Work |
|---|---|---|---|---|---|---|
| W0-01 | Repository preservation (`feat/production-hardening-wave1`) | P0 | Orchestrator | `VERIFIED_LOCAL` | Pushed `95cc6e0`; `master` untouched at `31ec6e3` | — |
| W1-SEC-01..06 | High-entropy tokens, SHA-256 digests, HttpOnly cookies, validation, headers, one-time recovery | P0 | Agent 02 | `VERIFIED_LOCAL` | 152/152 security/pricing tests, 13/13 integration tests | Apply SQL migrations to staging |
| W1-BIL-01..03 | Configurable pricing (`candidate_d_29_39` default), `sk_live_` guard, webhook idempotency & revocation | P0 | Agent 03 | `VERIFIED_LOCAL` | `src/config/pricing.ts`, `/checkout` 2-option Model D grid | Founder final pricing + Stripe CLI staging test |
| W2-TRUST-01 | Remove fabricated testimonials (`Sarah K.`, `James R.`), `12,847` counter, and `"neural firmware"`/`"Neural potential"` copy | P0 | Agent 08 | `VERIFIED_LOCAL` | `page.tsx`, `SocialProof.tsx`, `report/page.tsx`, `assessment/page.tsx` | Spanish copy native review |
| W2-ART-01 | Nano Banana 3 Concepts A, B, C + 4-item Preview Kit + `/visual-gallery` | P1 | Agent 07 | `IMPLEMENTED` | 7 renders in `public/assets/prestige/concepts/` + `visual_direction_review.md` | Founder visual sign-off; retry `preview-shadow-attach`; alpha cutout pipeline |
| W2-ARCH-01 | Modularize `report/page.tsx` (2,604→2,172) & `page.tsx` (1,721→1,207) | P1 | Agent 01 | `VERIFIED_LOCAL` | Extracted `ReportIcons.tsx`, `ReportMockData.ts`, `FrameworkVisualMockups.tsx` | Split report tabs further in Wave 3 |
| W2-ARCH-02 | Zero ESLint errors AND zero ESLint warnings | P1 | Agent 01 | `VERIFIED_LOCAL` | `npx eslint src` → **0 errors, 0 warnings**; `tsc` exit 0 | Maintain in CI |
| W2-PSY-01 | Public-domain instrument migration feasibility study | P0 | Agent 04 | `VERIFIED_LOCAL` | `docs/INSTRUMENT_MIGRATION_FEASIBILITY.md` | Founder approval to build parallel IPIP-50/IPIP-NEO-120 track |
| W2-PERS-01 | 52-profile EN/ES synthetic personalization matrix | P0 | Agent 05 | `VERIFIED_LOCAL` | `114 passed, 0 failed` (104 runs, 42 unique EN & ES summaries) | Expand narrative nuance in Wave 3 |
| W2-GROW-01 | Shareable cards supporting `1:1`, `4:5`, `9:16` + Light/Dark | P2 | Agent 11 | `VERIFIED_LOCAL` | `src/components/report/ShareableSnippet.tsx` | Add optional OG share route in Wave 3 |
| W2-OPS-01 | Draft `/privacy`, `/terms`, `/refunds` + `POST /api/privacy/delete` + `checkRateLimitPersistent` | P0 | Agent 14 | `VERIFIED_LOCAL` | Pages live in build (`26/26`), RPC unit test passes | Legal counsel review & company details |
| W2-QA-01 | Playwright QA (Chromium 8 viewports + WebKit) | P0 | Agent 12 | `IN_PROGRESS` | **56 checks: 35 pass, 21 warn, 0 fail**; 3 real defects fixed; Hero HTTP 403 & `/report` 390px overflow resolved | Fix `/assessment` `360px` overflow + optimize `Big 5 SVG` PNG-wrapped SVGs + investigate Firefox headless hang |
| W2-HERO-01 | Self-host hero video (`public/assets/hero-bg.mp4`, 4.17 MB H.264) & remove broken Midjourney CDN 403 | P0 | Agent 06 | `VERIFIED_LOCAL` | Playwright `readyState=4`, `832x464`, `paused=false`, `opacity=0.78`, `0` console errors, `0` failed requests | — |
| W2-SLOP-01 | Install `SlopMonster` skill & de-slop customer-facing copy | P1 | Agent 08 | `VERIFIED_LOCAL` | `checkout` `3/5`→**`5/5 CLEAN`**, `report-narratives` `3/5`→**`5/5 CLEAN`**, `landing` `3/5`→`4/5` (Dark Triad taxonomy exception), `assessment` `3/5`→`4/5` (extractor-joined labels) | Review remaining landing copy in Spanish |
| W2-DL-01 | Install `design-loop` skill & run 2-round 3-critic loop on Hero & Report Overview | P1 | Agent 06 | `IMPLEMENTED` | `docs/design-loop/bar.md`, `progress.md`; fixed mobile logo/CTA, `49px`→`0px` mobile report overflow, military labels, Barnum demo summary; Hero Brief R2=`PASS` | Wave 3: remove hero bottom-right dead notch, fix mobile logo dot hue-rotate, strengthen mobile scrim, reword `Calibration Integrity` card, replace alarm-red `Expires` pill, tighten tab bar |
| W2-PERF-01 | Bundle & asset weight baseline | P1 | Agent 13 | `VERIFIED_LOCAL` | `docs/PERFORMANCE_REPORT.md` (1.54 MB JS, **143.11 MB** `assets/report/`, `Big 5 SVG/*.svg` are 2–4 MB base64 PNGs inside SVG wrappers) | Compress assets 10–20× in Wave 3 |
| W4-STG-01 | Connected staging Supabase + Stripe test + Resend verification | P0 | Orchestrator | `BLOCKED` | Deferred until founder supplies staging credentials | Execute in Wave 4 |

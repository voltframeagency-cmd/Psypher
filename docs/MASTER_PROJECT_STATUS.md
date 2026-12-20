# Psypher — Master Project Status

- **Updated:** 2026-12-20 (Wave 3B)
- **Repository:** `https://github.com/voltframeagency-cmd/Psypher`
- **Active Branch:** `feat/wave2-prestige-hardening`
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
| W2-QA-01 | Playwright QA (Chromium 8 viewports + WebKit) | P0 | Agent 12 | `VERIFIED_LOCAL` | All Wave 2/3 defects resolved: `/` `0` console errors & `0px` overflow (`1440`/`390`), `/report?demo=true` `0px` overflow (`1440`/`390`) & `0.39 MB` transfer, `/assessment` `0px` overflow (`360px`) | Firefox headless hang remains noted for Wave 4 |
| W2-HERO-01 | Self-host hero video (`public/assets/hero-bg.mp4`, 4.17 MB H.264) & remove broken Midjourney CDN 403 | P0 | Agent 06 | `VERIFIED_LOCAL` | Playwright `readyState=4`, `832x464`, `paused=false`, `opacity=0.78`, `0` console errors, `0` failed requests | — |
| W2-SLOP-01 | Install `SlopMonster` skill & de-slop customer-facing copy | P1 | Agent 08 | `VERIFIED_LOCAL` | `checkout` `3/5`→**`5/5 CLEAN`**, `report-narratives` `3/5`→**`5/5 CLEAN`**, `landing` `3/5`→`4/5` (Dark Triad taxonomy exception), `assessment` `3/5`→`4/5` (extractor-joined labels) | Review remaining landing copy in Spanish |
| W3-DL-01 | Design Loop & visual polish across Hero, Report Overview, & Landing WebGL2 | P1 | Agent 06 | `VERIFIED_LOCAL` | `CrystalizedBall` (`fa86493`), `LaserFlow` (`5e83b5b`), instanced-quad `GlassCoins` (`6c1a32b`), hero notch + mobile violet dot + scrim, compact 3-col report tab bar, calm `Access` pill, `Response Consistency` copy, `NarrativeBlock` hierarchy | Optional: visual review of remaining report tabs (`Shadow`, `Compatibility`) |
| W3-PERF-01 | Convert 16 base64-PNG-wrapped report SVGs to alpha-masked 512px WebP + remove `backdrop-blur` stall | P1 | Agent 13 | `VERIFIED_LOCAL` | **`48.36 MB` → `0.67 MB` (98.6% smaller)**; `GlassCoins` runtime `48s` → `12.3s` | — |
| W3B-SEC-LOCK | Nano Banana 3 lock redesign (`L1`, `L2`, `L3`) + alpha extraction + Section 4 swap | P1 | Agent 07 | `VERIFIED_LOCAL` | `lock-l1-obsidian-alpha.webp` (`20 KB`), `L2` (`37 KB`), `L3` (`29 KB`) in `/visual-gallery` & Section 4 | Founder picks final lock (`L1` active) |
| W3B-LF-01 | LaserFlow immediate beam, left-wrap preserved, obsidian transition fix, top mask, nav pill, 9-frame filmstrip + WebM | P0 | Agent 06 | `VERIFIED_LOCAL` | `c8ecf9f` + filmstrip `0–2500ms` (`bloom=1`, `0` grey washout, `0` errors, `0` GSAP warnings) | Optional: nudge L1 lock slightly off blurred bottom-left copy |
| W3B-MKT-01 | Single authoritative synthetic marketing sample fixture (`#PZ-8274`) & claim alignment | P0 | Agent 04 | `VERIFIED_LOCAL` | `marketing-sample.ts` + `marketing-preview-consistency.ts` (6/6 passed); removed `7 established frameworks` | — |
| W3B-PROV-01 | Surface 4-class `MeasurementProvenance` + purge ALL `\|\| 50`, `\|\| 78`, `\|\| "INTJ"` fallbacks | P0 | Agent 04 | `VERIFIED_LOCAL` | `provenance.ts`, `ProvenanceBadge.tsx`, `provenance-fallbacks-validation.ts` (5/5 passed) | Native Spanish provenance review |
| W3B-PERF-01 | Hero video (`4.17→1.33 MB`), 48-frame lazy WebP neural sequence (`9.49→1.63 MB`, `0 KB` initial), archive ~141 MB report masters, report code splitting (`500.6→222.0 KB`) | P0 | Agent 13 | `VERIFIED_LOCAL` | 3-run median benchmarks: desktop cold `neuralKB=0` initial / `1,581 KB` post-scroll, mobile `17 KB` post-scroll, `0` reduced-motion reqs | Remove SSR `<video src>` on mobile so `mobile_cold` skips 1.33 MB mp4 |
| W3B-MOD-01 | Experimental modular psychometrics (`IPIP-50`, `IPIP-NEO-120`) behind dev-only flag + item-reuse audit | P1 | Agent 04 | `VERIFIED_LOCAL` | `src/lib/psychology/modular/*`, `MODULAR_PSYCHOMETRIC_ARCHITECTURE.md`, 5/5 tests | Founder approval + full verbatim item licensing audit |
| W3B-QA-01 | Expanded customer journey QA (Chromium 19/20, WebKit 11/11, Firefox timeout) + 361 total assertions | P0 | Agent 12 | `VERIFIED_LOCAL` | `qa-wave3b-journey.mjs` (`0px` overflow across desktop & `360px` mobile); 7 suites = **361 passed, 0 failed** | Firefox headless timeout; physical device pass; `/report` expired-token UI check |
| W4-STG-01 | Connected staging Supabase + Stripe test + Resend verification | P0 | Orchestrator | `BLOCKED` | Deferred until founder supplies staging credentials | Execute in Wave 4 |

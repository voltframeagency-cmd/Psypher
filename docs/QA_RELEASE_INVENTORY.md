# Psypher — QA Release Inventory (Wave 5D)

- **Updated:** 2026-12-20
- **Rule:** Never classify an untested route, browser, or device as verified.

## 0. Latest Wave 5D Verification Snapshot
- **ESLint:** `0` errors, `0` warnings
- **TypeScript (`tsc --noEmit`):** `0` errors
- **Unit & Integration Suites (`npm run test:unit`):** **17/17 suites PASSED** (incl. new `wave5d-deep-personalization.ts` **9/9** covering 5 matched identical-domain pairs in EN & ES, flat/tied-facet zero-misstatement, 44+ unique headlines, `selectionRationale`; `wave5-dossier-architecture.ts` **9/9** verifying **15/15 bespoke NB3** & **28** Milkman experiments)
- **NEO-120 Quality Lab V3 (`npm run lab:neo120`):** `1,000` profiles (`1,000` EN + `250` ES), **`96,493` numerical tokens audited**, `0` stray trait `%`, `0` flat-domain misstatements, `0` defects, **`11/11` mutations caught**
- **Production Build (`npm run build`):** **29/29 routes** compiled cleanly
- **Playwright Runtime QA (Chromium, local `next start`):** **12/12 PASSED**, `0` console errors; Stockholm light-mode `GradientASCII` confirmed `data-webgl-state="active"`; tab-switch `<h1>` confirmed crisp (`opacity: 1`, `filter: none`, zero `BlurText` stall)
- **Sculpture Library:** **15/15 bespoke Nano Banana 3 WebP** (`~325 KB` class) + 5 plinthless `-alpha.webp` cutouts (Titanium regenerated `34.3 KB` RGBA, `cornerMaxA=0`)
- **Prior Remote CI (Wave 5C `56a5c10`):** Run `#50650437887` **5/5 PASSED** (Lint/Build, Chromium, Firefox, WebKit, Official Lighthouse Desktop & Mobile)

---

## 0z. Previous Wave 5C Verification Snapshot
- **ESLint:** `0` errors, `0` warnings
- **TypeScript (`tsc --noEmit`):** `0` errors
- **Unit & Integration Suites (`npm run test:unit`):** **16/16 suites PASSED** (`wave5-dossier-architecture.ts` **9/9**, incl. real WebP alpha transparency, EN/ES Explorer purity, balanced question-led copy)
- **NEO-120 Quality Lab V2 (`npm run lab:neo120`):** `1,000` profiles (`1,000` EN + `250` ES), **`79,258` numerical tokens audited**, `0` stray trait `%`, `0` defects, **`11/11` mutations caught**
- **Production Build (`npm run build`):** **29/29 routes** compiled cleanly
- **Playwright Runtime QA (Chromium, local `next start`):** **12/12 PASSED** (all 5 `-alpha.webp` cutouts, keyboard `ArrowRight`/`End` nav, 6-facet evidence drawer + methodology toggle, Spanish zero-truncation, `0` console errors, `0px` desktop & `360px` mobile ES Stockholm overflow)
- **Prior Remote CI (Wave 5B `ecc2c15`):** Run `#50641007494` **5/5 PASSED** (Desktop LCP `796 ms` / TBT `0 ms` / CLS `0.0002`; Mobile LCP `3,754 ms` / TBT `13 ms` / CLS `0`)

---

## 0a. Previous Wave 5B Verification Snapshot
- **ESLint:** `0` errors, `0` warnings
- **TypeScript (`tsc --noEmit`):** `0` errors
- **Unit & Integration Suites (`npm run test:unit`):** **16/16 suites PASSED** (`wave5-dossier-architecture.ts` `7/7`, incl. `/100` scale & zero internal NB3 DOM notes)
- **NEO-120 Quality Lab V2 (`npm run lab:neo120`):** `1,000` profiles (`1,000` EN + `250` ES), **`51,053` tokens audited**, `0` stray trait `%` tokens, `0` defects, **`11/11` mutations caught**
- **Production Build (`npm run build`):** **29/29 routes** compiled cleanly (incl. `/internal/editorial-concepts`, `noindex`)
- **Playwright Runtime QA (Chromium, local `next start`):** **12/12 PASSED** (incl. Server Component hero behavior, `79/100` scale assertions, zero internal NB3 notes, collapsible `Publication View`, Layer 04 sculpture swap, `0px` desktop & `360px` mobile overflow)
- **Prior Remote CI (Wave 5 `f7d021e`):** Run `#50636887170` **5/5 PASSED** (Desktop LCP `778 ms` / TBT `0 ms`; Mobile LCP `3,836 ms` / TBT `27 ms` — Wave 5B Server Component Hero split targets improving Mobile LCP on this push)

---

## 0b. Previous Wave 5 Verification Snapshot
- **ESLint:** `0` errors, `0` warnings (`<Image unoptimized />` across all Wave 5 dossier sculpture frames)
- **TypeScript (`tsc --noEmit`):** `0` errors
- **Unit & Integration Suites (`npm run test:unit`):** **16/16 suites PASSED** (including new `wave5-dossier-architecture.ts` `6/6`)
- **NEO-120 Quality Lab V2 (`npm run lab:neo120`):** `1,000` profiles (`1,000` EN + `250` ES), **`51,053` numerical tokens audited**, `0` defects, **`11/11` mutations caught**
- **Production Build (`npm run build`):** **28/28 routes** compiled cleanly
- **Playwright Runtime QA (Chromium, local `next start`):** **12/12 PASSED** (including cover sculpture load, interactive Layer 04 Hidden Costs toggle + `src` swap, zero ES English leaks, `0px` desktop `1440px` & mobile `360px` overflow)
- **Sculpture Pilot Assets:** `15` WebP files (`10.1–48.1 KB`, `~325 KB` total) — `11` bespoke NB3 + `2` interim tension-graded + `2` prestige NB3 reuses

---

## 1. Historical Wave 2 Baseline (Superseded by Wave 5 Above)

| Check / Suite | Command | Result | Status |
|---|---|---|---|
| ESLint Check | `npx eslint src` | **0 errors, 0 warnings** (down from 67 errors / 62 warnings!) | `VERIFIED_LOCAL` |
| TypeScript Type Check | `npx tsc --noEmit` | Exit 0 (0 errors) | `VERIFIED_LOCAL` |
| Production Build | `npm run build` | Exit 0; **26/26 static routes**; 0 lockfile warnings | `VERIFIED_LOCAL` |
| Scoring Regression | `npx tsx src/tests/scoring-validation.ts` | **66 passed, 0 failed** | `VERIFIED_LOCAL` |
| Security, Pricing & Persistent Rate Limit | `npx tsx src/tests/security-pricing-validation.ts` | **152 passed, 0 failed** | `VERIFIED_LOCAL` |
| Checkout & Recovery Integration | `npx tsx src/tests/checkout-recovery-integration.ts` | **13 passed, 0 failed** | `VERIFIED_LOCAL` |
| 52-Profile EN/ES Personalization Matrix | `npx tsx src/tests/personalization-matrix.ts` | **114 passed, 0 failed** (104 runs, 42 unique EN & ES summaries) | `VERIFIED_LOCAL` |
| **Total Automated Assertions** | — | **`345 passed, 0 failed`** | `VERIFIED_LOCAL` |

## 2. Playwright Cross-Browser QA (`scripts/qa-playwright.mjs`, Local `next start -p 3100`)

- **Engines Executed:** Chromium (46 checks, 8 viewports: `360–1920`) + WebKit (10 checks, `390` & `1440`)
- **Summary:** **`total: 56 | passed: 35 | warnings: 21 | failed: 0`**
- **Firefox Headless:** **Timed out / hung after launch** (likely WebGL/OGL shader or 240-frame canvas under software rendering). Marked `BLOCKED` pending non-headless or staging check.
- **Physical Mobile Devices:** `NOT_STARTED` (all mobile checks above are emulated viewports).

### Real Defects Caught & FIXED in Wave 2
1. **`/report?demo=true` runtime crash:** `ReferenceError: gsap is not defined` in `ReportIcons.tsx` → **Fixed & verified** (renders cleanly).
2. **`/checkout` duplicate `$29` tier card:** Model D showed redundant `$29 Core` next to `$29 Personal Dossier` → **Fixed & verified** (renders clean 2-option `$29 / $39` grid).
3. **`/report?demo=true` dark-mode contrast defect:** 7 cards used Tailwind `dark:` instead of `isLightMode` state → **Fixed & visually verified** (`qa_report_demo_1440.png`).
4. **Minor copy typo:** `"Your navigate"` → `"You navigate"` in `ReportMockData.ts` → **Fixed**.

### Real Warnings Discovered (Queued for Wave 3 Fix)
| Warning | Affected Views | Detail | Status |
|---|---|---|---|
| **Mobile overflow on `/report?demo=true`** | `360px` (`79px`), `390px` (`49px`), `430px` (`9px`) | Chromium & WebKit (`0px` at `768px–1920px`) | `NOT_STARTED` |
| **Mobile overflow on `/assessment`** | `360px` (`22px`) | Chromium (`0px` at `390px–1920px`) | `NOT_STARTED` |
| **Broken Big 5 SVG paths on `/report?demo=true`** | All viewports (5 SVGs) | `/assets/report/Big 5 SVG/{Openness,Conscientiousness,Extraversion,Agreeableness,Neuroticism}.svg` | `NOT_STARTED` |
| **Landing `/` console 403 + lazy image loads** | `/` (`360–1920px`) | 1 HTTP 403 console error (`/` resource) + `3D Lock.svg`, `moment-authority-monolith.jpg`, `logo.svg` incomplete at snapshot time (also WebKit below-fold lazy PNGs) | `NOT_STARTED` |
| **Visual Gallery lazy image** | `/visual-gallery` (`360–430px`) | `moment-signature-emblem.jpg` still loading at `400ms` snapshot | `NOT_STARTED` |

## 3. Still Untested (Wave 4 Staging Acceptance)
- Live Supabase migrations (`20261218` + `20261219`), RLS policies, and persistent rate-limit RPC
- Live Stripe CLI test-mode webhooks, async payments, expirations, and refund/dispute revocations
- Live Resend email delivery to controlled test inbox
- Real physical iOS Safari & Android Chrome verification
- Print/PDF multi-page visual export & full Spanish E2E flow

## Wave 3B — Multi-Browser Customer Journey & Transition QA (2026-12-20)
> All browser runs are **local synthetic emulation** (Playwright headless on Windows), NOT physical-device certification.

- **Automated Unit/Integration Suites (7 suites):** **361 passed, 0 failed** (`scoring` 66, `security-pricing` 152, `checkout-recovery` 13, `personalization` 114, `marketing-preview` 6, `provenance-fallbacks` 5, `modular-psychometrics` 5).
- **LaserFlow 9-Frame Filmstrip (`scripts/qa-laserflow-transition.mjs`):** `0ms, 250ms, 500ms, 750ms, 1000ms, 1250ms, 1500ms, 1800ms, 2500ms` + `laserflow_transition_walkthrough.webm`. Result: `bloom=1` on all 9 frames, `0` grey washout, `0` errors, `0` GSAP warnings, `0` neural requests under `prefers-reduced-motion`, `contextLost=false`, `overflowX=0`.
- **Chromium (`scripts/qa-wave3b-journey.mjs`):** **19/20 checks passed** — all 11 desktop routes `HTTP 200` / `0px` overflow; all 4 `@360px` mobile routes `0px` overflow; provenance badges (`3` visible), Shadow tab, print media, and assessment render passed. `report_expired_state` mock (`410`) did not match the client-side error text regex (tracked for Wave 3C follow-up).
- **WebKit:** **11/11 routes `HTTP 200`, `0px` overflow, `0` errors**.
- **Firefox:** Timed out after `35,000 ms` (same headless launch/WebGL stall documented in Wave 2; unresolved in headless environment).

## Wave 3C — Expired Report `410`, CLS Matrix & Firefox Diagnosis (2026-12-20)
- **Automated Suites (8 suites):** **366 passed, 0 failed** (361 Wave 3B baseline + 5 new Wave 3C hardening assertions).
- **Expired Report (`HTTP 410 REPORT_EXPIRED`):** Both `?token=` and `HttpOnly` cookie session paths return/handle `410` cleanly, displaying `Report Access Expired` with `Request New Magic Link` (`/restore`) CTA and support policy link (`wave3c_report_expired_state.png`).
- **Mobile Cold Network Audit:** `mp4Requests: []`, `neuralRequests: []` (`0 B` video & animation on mobile).
- **Firefox Control Diagnostic (`scripts/qa-firefox-diag.mjs`):** `firefox.launch()` completes in `1,024 ms`, then **both** `default_headless` and `software_webrender_no_webgl` time out at `12,000 ms` during `newContext()`/`newPage()`. Root cause is **Playwright `firefox-1532` Windows headless IPC** (not WebGL or application code). Classified honestly as **Environment-Blocked on Windows Headless — validate in isolated Linux CI**.

## Wave 3D — Repository Independence, Linux CI & Runtime QA (2026-12-20)
- **Repository Independence:** Installed `playwright` & `tsx` directly in Psypher `devDependencies`; removed ALL hardcoded `filekit` and `C:/Users/mahdi` references across all 8 scripts; verified clean **`npm ci`** succeeded; installed Psypher's own Chromium (`1260`) & WebKit (`2413`).
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Implemented (NOT yet executed on GitHub Actions until pushed) — covers `quality-and-unit` (`npm ci`, lint, typecheck, `test:unit`, build) and `browser-qa` matrix (`[chromium, firefox, webkit]` on `ubuntu-latest` with OS deps + artifact upload).
- **Automated Unit/Integration Suites (9 suites):** **372 passed, 0 failed** (`scoring` 66, `security-pricing` 152, `checkout-recovery` 13, `personalization` 114, `marketing-preview` 6, `provenance-fallbacks` 5, `modular-psychometrics` 5, `wave3c-hardening` 5, `report-intelligence` 6).
- **Portable Runtime Behavioral QA (`npm run qa:runtime`):**
  - **Chromium:** **9/9 passed** (below-fold deferral, mobile 0 MP4/neural, reduced-motion 0 MP4/neural, HTTP 410 expiry on token+cookie, direct `?id=` refusal, sample consistency, provenance expansion + ES parity, `/internal/report-comparator`, `/assessment` + `/restore`).
  - **WebKit:** **9/9 passed**.
  - **Firefox:** Queued for Linux CI (`ubuntu-latest`) due to Windows Playwright headless IPC hang.

## Wave 3E — Cross-Browser Resilience, 1,000-Profile Lab & Lighthouse CI (2026-12-20)
- **Automated Unit/Integration Suites (10 suites):** All passing (`npm run test:unit` EXIT 0; includes new `report-quality-lab.ts` 10 assertions and expanded `modular-psychometrics-validation.ts` 8 assertions).
- **Portable Runtime Behavioral QA (`scripts/qa-runtime-behaviors.mjs`, 11 checks):**
  - **Chromium Local:** **11/11 passed** (incl. Check 6 exact numeric consistency on `SAMPLE #PZ-8274`, Check 8 production gate restricting `/internal/report-comparator`, Check 10 WebGL-disabled graceful fallback across all 3 landing sections, Check 11 simulated `webglcontextlost` recovery to fallback with `0` `pageerror`s).
  - **Linux CI (`chromium`, `firefox`, `webkit`, `lighthouse`):** Updated `.github/workflows/ci.yml` to run all 3 browsers + authorized `/internal/report-comparator` check + Official Lighthouse CI (`lighthouse@12.6.1`, 3-run medians, JSON+HTML artifacts). Run `#50603245212` passed **5/5** (`chromium` 11/11 + authorized comparator, `firefox` 11/11, `webkit` 11/11, Desktop LH `100`, Mobile LH `86`).

## Wave 4A — Deep Product Intelligence, 12 Suites & Primary-Source Verification (2026-12-20)
- **Automated Unit/Integration Suites (12 suites):** All wired into `npm run test:unit` (adds `ipip-neo-120-verification.ts` 7 assertions w/ 30-facet isolation & `staging-e2e-scenarios.ts` 12 commercial scenarios; expands `report-quality-lab.ts` to 13 assertions w/ 12,291-token coverage & 5/5 mutation catches).
- **Primary-Source Traceability:** `120/120` exact text + facet + key verification against `https://ipip.ori.org/30FacetNEO-PI-RItems.htm` (`docs/IPIP_NEO_120_TRACEABILITY_MATRIX.md`).
- **Runtime Behavioral QA (`scripts/qa-runtime-behaviors.mjs`, 12 checks):** Adds Check 12 verifying `/report/deep-preview` renders Person A & B (both `79%` E, distinct facet narratives), Stockholm/Obsidian theme toggle, `0px` desktop/360px overflow, and captures 3 synthetic dossier screenshots.
- **Static & Build Gate:** `npm run lint` (`0` errors, `0` warnings), `npm run typecheck` (Exit 0), `npm run build` (Exit 0, `27` routes with `ƒ /internal/report-comparator` dynamic).

## Wave 4B — Precision, Real Route Integration & Quality Lab V2 (2026-12-20)
- **Automated Unit/Integration Suites (15 suites):** Adds `neo120-precision-localization.ts` (`5/5`), `application-integration.ts` (`15/15` **`APPLICATION_INTEGRATION_TESTED`** against real handlers), and `neo120-quality-lab.ts` (`6/6`, **`1,000` 120-item profiles, `31,577` tokens, `9/9` mutations caught**).
- **Verification Taxonomy:** Strictly separates `SPECIFICATION_TESTED` (`staging-e2e-scenarios.ts` 12/12), `APPLICATION_INTEGRATION_TESTED` (`application-integration.ts` 15/15), and `VERIFIED_STAGING` (pending external staging credentials).
- **Runtime Behavioral QA (`scripts/qa-runtime-behaviors.mjs`, 12 checks):** Chromium **12/12 passed** including Spanish executive leak check and Compare 2 Personas mode.
- **7-Persona Export Bundle (`scripts/export-7-persona-dossiers.mjs`):** Exported `desktop-1440.png`, `mobile-390.png`, `full-page.png`, `report.pdf`, and `narrative-{en,es}.txt` for all 7 synthetic editorial personas (untracked under `test-results/dossiers-wave4b/`).
- **Static & Build Gate:** `npm run lint` (`0/0`), `npm run typecheck` (`0`), `npm run build` (`28` routes), `npm run staging:preflight` (clean JSON, zero secrets printed).

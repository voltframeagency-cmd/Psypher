# Psypher — Authoritative Launch Readiness & Blocker Matrix

- **Updated:** 2026-12-20 (Wave 4A — reconciled against live repo & GitHub Actions CI)
- **Active Branch:** `feat/wave2-prestige-hardening` (**`master` untouched at `31ec6e3`**)
- **Live Payments:** **DISABLED** (`sk_live_` blocked)

| ID | Severity | Blocker / Area | Impl Status | Verification Status | Evidence | Remaining Action | External Dependency | Owner |
|---|---|---|---|---|---|---|---|---|
| **BLK-01** | ~~P0~~ | Fabricated testimonials (`Sarah K.`, `James R.`) & `12,847` counter | `IMPLEMENTED` | **`VERIFIED_LOCAL` (Resolved Wave 2)** | Replaced with Evidence Before Purchase & `#PZ-8274` fixture | Spanish native copy pass | None | Agent 08 |
| **BLK-02** | **P0** | Commercial licensing unconfirmed for current 54-item production scales (BFI-2-S / DTDD / AAS-12) | `IMPLEMENTED` (parallel PD experimental track ready) | **`VERIFIED_LOCAL` (IPIP-NEO-120 verified 120/120 vs `ipip.ori.org`)** | `docs/IPIP_NEO_120_TRACEABILITY_MATRIX.md` | Decide: migrate production to public-domain IPIP-50/NEO-120 + HEXACO or acquire written licenses | Founder / Scientific Advisor | Founder |
| **BLK-03** | **P0** | Supabase migrations (`20261218` + `20261219`) not yet run on staging/prod | `IMPLEMENTED` | `VERIFIED_LOCAL` | `docs/CONNECTED_STAGING_SETUP.md` | Apply migrations on staging Supabase | Staging Supabase credentials | Founder |
| **BLK-04** | **P0** | Staging/prod secrets missing (`PSYPHER_SESSION_SECRET`, `sk_test_`, Resend) | `IMPLEMENTED` | `BLOCKED_EXTERNAL` | `docs/CONNECTED_STAGING_SETUP.md` | Provision staging env vars | Stripe/Supabase/Resend accounts | Founder |
| **BLK-05** | **P0** | Legal drafts (`/privacy`, `/terms`, `/refunds`) lack entity registration & counsel review | `IMPLEMENTED` | `BLOCKED_EXTERNAL` | Live routes in build | Fill `[PLACEHOLDER]` fields + counsel approval | Legal counsel | Founder |
| **BLK-06** | **P0** | Final commercial pricing undecided | `IMPLEMENTED` (configurable) | `BLOCKED_EXTERNAL` | `src/config/pricing.ts` (`candidate_d_29_39` test profile) | Select final pricing after validation | Founder decision | Founder |
| **BLK-07** | **P0** | Connected staging Stripe webhook/refund & Resend email E2E | `IMPLEMENTED` | `VERIFIED_LOCAL` (12/12 service doubles) | `src/tests/staging-e2e-scenarios.ts` | Run live E2E against staging providers | Staging credentials | Orchestrator |
| **BLK-08** | ~~P1~~ | Playwright mobile overflow, 5 broken Big 5 SVGs, `/` 403, Firefox crash | `IMPLEMENTED` | **`VERIFIED_LOCAL` + `VERIFIED_CI` (Resolved Waves 3–3E)** | Run `#50603245212`: Chromium 11/11, Firefox 11/11, WebKit 11/11 | None (re-confirmed in Wave 4A CI) | None | Agent 12 |
| **BLK-09** | ~~P1~~ | `public/assets/report/` weighed `143.11 MB`; `logo.svg` weighed `246 KB` | `IMPLEMENTED` | **`VERIFIED_LOCAL` (Resolved Waves 3B–3E)** | Report assets `1.78 MB`; icons `0.67 MB`; `logo.webp` `5.2 KB` wire; Desktop LH `100` | None | None | Agent 13 |
| **BLK-10** | **P1** | Physical iOS Safari & Android Chrome device QA (distinct from emulated viewports) | `NOT_STARTED` | `NOT_STARTED` | Emulated `360/390px` passed; physical devices untested | Test on real iPhone & Android hardware | Physical devices | Founder |
| **BLK-11** | **P1** | Mobile Lighthouse LCP (`4,267 ms` in Wave 3E) | `IMPLEMENTED` (Wave 4A hero paint fix) | Pending Wave 4A CI run | Removed `html.js-ready` `opacity:0` + video duplicate poster | Confirm in Wave 4A Lighthouse CI run | None | Agent 13 |
| **BLK-12** | **P1** | Empirical psychometric validation (α, ω, test-retest, real cohort norms) | `NOT_STARTED` | `NOT_STARTED` | Synthetic 1,000-profile lab checks determinism only | Run consented cohort pilot (`n ≥ 300`) | IRB/consent & participants | Founder / Advisor |
| **BLK-13** | **P2** | `Psypher-Staging-Review.zip` absent locally | `DEFERRED` | `BLOCKED_EXTERNAL` | Equivalent hardening independently built in Waves 1–4A | Confirm if anything remains | Founder archive check | Founder |

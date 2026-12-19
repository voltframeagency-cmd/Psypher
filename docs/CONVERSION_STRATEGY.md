# Psypher — Conversion Strategy & Ethical Funnel Audit

- **Updated:** 2026-12-19

## Critical Trust Fixes Required Before Launch
1. **Remove Fabricated Testimonials:** `src/app/page.tsx:1582-1597` contains hardcoded quotes attributed to `"Sarah K."` and `"James R."` plus `src/components/SocialProof.tsx`. Replace with authentic consented beta feedback or a transparent product-preview walkthrough.
2. **Remove Hardcoded Counter:** `src/app/page.tsx:1600` hardcodes `"12,847"` reports. Remove until backed by a real verified DB count.
3. **Eliminate Unnecessary Analysis Delays:** Verify `AnalysisStep` timers (`1200ms` staggered delays in `assessment/page.tsx`) accurately mirror real computation — avoid simulated waiting.

## High-Leverage Ethical Conversion Opportunities (Wave 2–3)
- **Clear Time & Depth Expectation:** Display honest completion time (~8–10 minutes for 54 items + 5 scenarios) and clearly show what the free preview unlocks vs. paid dossier.
- **Stronger Free Preview:** Give users one genuinely actionable, score-grounded trait + uncertainty band insight before the paywall (reduces uncertainty & builds competence trust).
- **Assessment Abandonment Recovery:** Persist progress in `sessionStorage`/`localStorage` with clear resume prompt and transparent local-privacy notice.
- **Single-Page Dedicated Checkout:** `/checkout` removes navigation clutter, shows exact one-time price (no hidden subscriptions!), explains 30-day guarantee & permanent magic-link access, and handles cancellation/expired sessions gracefully.
- **Transparent Experimentation Framework:** Run controlled A/B tests on `PSYPHER_PRICING_PROFILE` (`candidate_a_19`, `candidate_b_29`, `candidate_c_19_29_49`, `candidate_d_29_39`) once real organic traffic exists.

## Strictly Prohibited Patterns
- Fake testimonials, fake user counts, fabricated endorsements
- Artificial scarcity / countdown timers
- Fear-based manipulation or unsupported personal-danger claims
- Hidden subscriptions or auto-renewing trial traps (a major competitor weakness — see `COMPETITOR_ANALYSIS.md`)

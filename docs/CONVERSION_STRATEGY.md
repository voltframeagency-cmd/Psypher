# Psypher — Conversion Strategy & Ethical Funnel Audit

- **Updated:** 2026-12-19

## Wave 2 Trust Remediation Completed (`VERIFIED_LOCAL`)
- Removed fabricated testimonials (`Sarah K.`, `James R.`) from `src/app/page.tsx` and `src/components/SocialProof.tsx`.
- Removed hardcoded `"12,847"` user counter & GSAP ticker animation.
- Replaced with **Evidence Before Purchase** showcase linking directly to the interactive synthetic sample dossier (`/report?demo=true`), explaining Measured vs. Derived provenance, uncertainty bands, and one-time pricing.
- Tightened artificial `AnalysisStep` delays (`1200ms → 200ms`).
- Removed unqualified `"30-day money-back guarantee"` copy prior to legal policy finalization; linked footer to `/privacy`, `/terms`, `/refunds`.
- Added explicit `PRICING_TEST_MODE_BANNER` on `PricingSection` and `/checkout` while final pricing remains undecided.

## Wave 3 Conversion Experiments (Pending Real Traffic)
1. Compare **Model D (`$29 / $39`)** vs. **Modified D (`$29 / $49`)** once organic traffic hits ≥ 200 checkout visits.
2. Measure free-preview → checkout click-through rate with single interactive trait insight + uncertainty band above paywall.
3. Add abandonment resume prompt for interrupted assessments (`sessionStorage` recovery).
4. Evaluate whether partner-invite sharing cards (`1:1`, `4:5`, `9:16` added in Wave 2) drive organic referrals.

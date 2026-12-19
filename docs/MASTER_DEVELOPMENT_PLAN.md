# Psypher — Master Development Plan

- **Updated:** 2026-12-19

| Wave | Focus | Status | Key Outputs |
|---|---|---|---|
| **Wave 0** | Discovery & preservation | `VERIFIED_LOCAL` | Branch `feat/production-hardening-wave1`, baseline commit `c177671` |
| **Wave 1** | Foundational hardening | `VERIFIED_LOCAL` | Pushed branch `feat/production-hardening-wave1` (`95cc6e0`); security/session/DB migration, Stripe guards, deterministic synthesis, 20 `docs/` files |
| **Wave 2** | Trust, creative previews, modularization, licensing study, 52-profile matrix, Playwright QA | `VERIFIED_LOCAL` | Branch `feat/wave2-prestige-hardening`; zero fake proof, 7 Nano Banana 3 renders + `/visual-gallery`, `candidate_d_29_39` default, modular extracts, legal drafts + `/api/privacy/delete`, **0 ESLint errors / 0 warnings**, **345 assertions**, Playwright 3-engine QA, IPIP migration feasibility study |
| **Wave 3** | Asset optimization, deeper report modularization & UX polish | `NOT_STARTED` | Compress `public/assets/report/` (143 MB → <10 MB WebP/AVIF), retry `preview-shadow-attach-sculptural`, decompose `report/page.tsx` tabs, `prefers-reduced-motion` full pass, build IPIP-50/IPIP-NEO-120 parallel scoring track if approved |
| **Wave 4** | Connected staging acceptance | `NOT_STARTED` | Apply Supabase migrations, Stripe CLI test webhooks/refunds, Resend test inbox delivery, live persistent rate-limit verification |
| **Wave 5** | Release candidate | `NOT_STARTED` | Physical iOS/Android QA, legal counsel review, commercial instrument licensing sign-off, final founder pricing & launch decision |

## Non-Negotiable Guardrails
- `master` stays untouched at `31ec6e3` until founder merge approval.
- No live Stripe payments or charges.
- No production database mutations prior to staging validation.
- No finalized commercial pricing without founder approval.
- No fabricated claims, testimonials, counts, or verification results.

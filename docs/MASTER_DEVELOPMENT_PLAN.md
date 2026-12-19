# Psypher — Master Development Plan

- **Updated:** 2026-12-19
- **Mandate:** Transform Psypher into a commercially launch-ready, scientifically responsible, production-grade B2C psychometric intelligence platform.

## Execution Waves

| Wave | Focus | Status | Key Outputs |
|---|---|---|---|
| **Wave 0** | Discovery & preservation | `VERIFIED_LOCAL` | Branch `feat/production-hardening-wave1`, baseline commit `c177671`, full audit of routes/env/tests/artifacts |
| **Wave 1** | Parallel foundational hardening | `VERIFIED_LOCAL` | Security/session/DB migration, test-mode Stripe billing profiles, deterministic synthesis, zero lint/TS errors, 2 concept visuals, 12-competitor research, 4 test suites, 20 `docs/` files |
| **Wave 2** | Parallel product development | `NOT_STARTED` | Modularize `report/page.tsx` & `page.tsx`, replace fabricated testimonials/counters, retry Concept C & expand visual library, legal/privacy pages, methodology/SEO hub, localized ES audit, sharing cards (1:1 / 4:5 / 9:16) |
| **Wave 3** | Integrated experience | `NOT_STARTED` | End-to-end UX polish (free preview → checkout → cookie-auth report → recovery), print/PDF fidelity, responsive 360px–1920px, `prefers-reduced-motion`, Lighthouse >90 perf / >95 a11y/SEO |
| **Wave 4** | Commercial verification | `NOT_STARTED` | Staging Supabase migration, Stripe CLI test webhooks & refunds, Resend test inbox delivery, security review, scientific claims review |
| **Wave 5** | Release candidate | `NOT_STARTED` | Full cross-browser regression, real-device mobile checks, production config audit, founder sign-off on pricing & licensing |

## Non-Negotiable Guardrails
- No pushing to GitHub remote without explicit authorization.
- No live Stripe keys or customer charges (`sk_live_` blocked in `src/lib/stripe/client.ts`).
- No production database mutations prior to staging validation.
- No finalized pricing before founder approval.
- No fabricated testimonials, user counts, scientific claims, or verification evidence.

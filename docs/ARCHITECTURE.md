# Psypher — Architecture Specification

- **Updated:** 2026-12-19
- **Stack:** Next.js 16.2.2 (App Router, Turbopack), React 19.2.4, TypeScript 5, Tailwind CSS 4, Supabase (`@supabase/supabase-js`), Stripe (`stripe` v21), GSAP 3.14, Lenis, OGL.

## Route Inventory

| Route | Kind | Auth / Indexing | Purpose |
|---|---|---|---|
| `/` | Static | Public / Indexable | Marketing landing page & 7-framework showcase |
| `/assessment` | Static | Public / Indexable | Main 54-item BFI-2-S + DTDD + AAS-12 + Scenario flow |
| `/assessments/quick` | Static | Public / Indexable | Alternate quick scan entry |
| `/checkout` | Static | Public / `noindex` | Dedicated single-page Stripe Checkout launcher & post-payment verifier |
| `/report` | Static shell | HttpOnly cookie / `noindex` | Authorized report dossier viewer (`?token=`/`?recovery=` stripped post-auth) |
| `/unlock` | Static | Public / `noindex` | Token / Stripe receipt ID portal (rejects `VRTX-88`) |
| `/restore` | Static | Public / `noindex` | Accountless email recovery requester (anti-enumeration) |
| `/api/assessment/save` | Dynamic | Public + sets owner cookie | Validates & persists pending assessment |
| `/api/assessment/audit` | Dynamic | Server-side / `noindex` | Psychometric fairness/DIF helper endpoint |
| `/api/checkout` | Dynamic | Owner cookie verified | Server-priced Stripe Checkout Session creator |
| `/api/checkout/verify` | Dynamic | Stripe session verified | Idempotent fulfillment + sets report cookie |
| `/api/webhook/stripe` | Dynamic | Stripe signature verified | Idempotent event ledger + async/expired/refund/dispute |
| `/api/report` | Dynamic | Cookie / token / recovery / session | Serves report payload; `DELETE` signs out |
| `/api/unlock` | Dynamic | Rate-limited | Exchanges credential for HttpOnly session cookie |
| `/api/recover` | Dynamic | Rate-limited | Issues one-time 30-min SHA-256 recovery links (up to 10 dossiers/email) |
| `/api/generate-report` | Dynamic | Rate-limited | Optional AI/fallback summary generator |

## Key Modules
- `src/config/pricing.ts`: Centralized configurable pricing profiles (5 research profiles).
- `src/config/questions.ts`: 54-item Quick Scan + 150-item Full Decode + 27-item SD3.
- `src/config/scenarios.ts`: 5 structured Response Framing scenarios.
- `src/lib/psychology/scoring.ts`: Primary deterministic psychometric engine (`PsychologyEngine`), emits `measurementProvenance` and `completionMetrics`.
- `src/lib/psychology/engine.ts`: Purely deterministic narrative assembler (`ReportEngine`), FNV-1a hashed selection, zero `Math.random()`.
- `src/lib/psychology/mlgvar.ts`: `LongitudinalNetworkEngine` — explicitly unused by onboarding radar (reserved for future longitudinal telemetry).
- `src/lib/scoring.ts`: **Legacy module** — imported solely by `src/lib/ai/gemini.ts`. Scheduled for consolidation in Wave 2.
- `src/lib/security/`: `keys.ts`, `session.ts`, `rateLimit.ts`, `validation.ts`.
- `src/lib/email/resend.ts`: Env-gated Resend REST mailer supporting single and multi-dossier recovery emails.

## Technical Debt Register
1. **Oversized Client Components:** `src/app/report/page.tsx` (~2,604 lines) and `src/app/page.tsx` (~1,704 lines) should be modularized into section components in Wave 2.
2. **Legacy Duplicate Scoring File:** `src/lib/scoring.ts` duplicates core scoring for `src/lib/ai/gemini.ts`.
3. **In-Memory Rate Limiter:** `src/lib/security/rateLimit.ts` protects single instances; staging/prod multi-region requires wiring `public.check_rate_limit_persistent` RPC or Upstash Redis.
4. **ESLint Warnings:** 62 non-blocking warnings remain (mostly unused imports / `<img>` vs `next/image`).
5. **Dual Route Overlap:** `/assessment` and `/assessments/quick` share substantial logic.

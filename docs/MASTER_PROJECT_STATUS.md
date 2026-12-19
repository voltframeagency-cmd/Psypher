# Psypher — Master Project Status

- **Updated:** 2026-12-19
- **Repository:** `https://github.com/voltframeagency-cmd/Psypher`
- **Local Path:** `C:\Users\mahdi\Downloads\psypher`
- **Active Branch:** `feat/production-hardening-wave1` (NOT pushed to remote)
- **Baseline Reference:** `31ec6e3` (`master`) → `c177671` (preserved pre-Wave 1 snapshot)
- **Allowed Statuses:** `NOT_STARTED` | `IN_PROGRESS` | `IMPLEMENTED` | `VERIFIED_LOCAL` | `VERIFIED_STAGING` | `VERIFIED_PRODUCTION` | `BLOCKED` | `DEFERRED` | `FAILED`

> Progress is tracked strictly by completed acceptance criteria, never arbitrary percentages.

## Workstream Status Ledger

| Task ID | Workstream / Description | Priority | Owner | Dependencies | Status | Evidence | Remaining Work |
|---|---|---|---|---|---|---|---|
| W0-01 | Repository & git preservation branch | P0 | Orchestrator | None | `VERIFIED_LOCAL` | Branch `feat/production-hardening-wave1`, baseline commit `c177671` | Keep `master` untouched until founder merge |
| W0-02 | External patch (`Psypher-Staging-Review.zip`) review | P0 | Orchestrator | None | `BLOCKED` | Archive absent locally across `C:\Users\mahdi`; equivalent hardening implemented independently | Supply archive later only if diffing is desired |
| W1-SEC-01 | High-entropy tokens + SHA-256 credential digests | P0 | Agent 02 | W0-01 | `VERIFIED_LOCAL` | `src/lib/security/keys.ts`; 149/149 security tests pass | Apply `20261219_production_hardening.sql` to staging Supabase |
| W1-SEC-02 | Signed HttpOnly session & owner cookies + URL stripping | P0 | Agent 02 | W1-SEC-01 | `VERIFIED_LOCAL` | `src/lib/security/session.ts`, `/api/report`, `/api/unlock`, `report/page.tsx` | Verify end-to-end cookies on staging HTTPS |
| W1-SEC-03 | Payload limits & input schema validation | P1 | Agent 02 | W0-01 | `VERIFIED_LOCAL` | `src/lib/security/validation.ts`; tests pass | Add integration fuzzing against staging API |
| W1-SEC-04 | Security headers + private-route `X-Robots-Tag: noindex` | P0 | Agent 02 | W0-01 | `VERIFIED_LOCAL` | `next.config.ts` compiles cleanly | Verify headers via HTTP inspection in staging |
| W1-SEC-05 | Database RLS hardening & persistent rate-limit SQL | P0 | Agent 02 | None | `IMPLEMENTED` | `supabase/migrations/20261219_production_hardening.sql` | Execute in staging Supabase and verify RLS |
| W1-SEC-06 | Accountless one-time recovery tokens & multi-dossier email | P1 | Agent 02 | W1-SEC-05 | `VERIFIED_LOCAL` | `/api/recover`, `/api/report`, `checkout-recovery-integration.ts` (13/13) | Verify Resend live test delivery |
| W1-BIL-01 | Configurable test-mode pricing profiles (A–D + legacy) | P0 | Agent 03 | W0-01 | `VERIFIED_LOCAL` | `src/config/pricing.ts`; all 5 profiles tested | Founder selects final pricing hypothesis |
| W1-BIL-02 | Live Stripe key safety guard (`sk_live_` blocked) | P0 | Agent 03 | W0-01 | `VERIFIED_LOCAL` | `src/lib/stripe/client.ts`; unit tests pass | None until launch authorization |
| W1-BIL-03 | Webhook idempotency, async, expiry, refund/dispute revocation | P0 | Agent 03 | W1-SEC-05 | `VERIFIED_LOCAL` | `src/app/api/webhook/stripe/route.ts`; 13/13 integration tests | Replay with Stripe CLI test events on staging |
| W1-PSY-01 | Fix `"LATEX"` typos & 3 duplicate items (Q139/140/142) | P1 | Agent 04 | W0-01 | `VERIFIED_LOCAL` | `src/config/scenarios.ts`, `src/config/questions.ts` | Review item provenance & translations |
| W1-PSY-02 | Provenance & completion metrics + attachment Dependency | P0 | Agent 04 | W0-01 | `VERIFIED_LOCAL` | `src/lib/psychology/scoring.ts`; 66/66 scoring tests | Empirical validation study (post-MVP) |
| W1-PSY-03 | Deterministic report synthesis (zero `Math.random()`) | P0 | Agent 05 | W1-PSY-02 | `VERIFIED_LOCAL` | `src/lib/psychology/engine.ts`; 21/21 matrix tests | Expand brick depth & Spanish phrasing |
| W1-ARCH-01 | Zero ESLint errors, zero TS errors, `turbopack.root` fixed | P1 | Agent 01 | W0-01 | `VERIFIED_LOCAL` | `tsc` exit 0, ESLint 0 errors (62 warnings), `next build` clean | Modularize `report/page.tsx` (2,604 lines) & `page.tsx` (1,704 lines) in Wave 2 |
| W1-ARCH-02 | Branded error boundary & 404 page | P2 | Agent 01 | W0-01 | `VERIFIED_LOCAL` | `src/app/error.tsx`, `src/app/not-found.tsx` | Visual browser check in Wave 3 |
| W1-ART-01 | Nano Banana 3 art-direction concepts (A, B, C) | P2 | Agent 07 | None | `IMPLEMENTED` | Concept A & B saved under `public/assets/prestige/concepts/`; Concept C failed HTTP 503 | Retry Concept C when server capacity returns |
| W1-MKT-01 | 12-competitor pricing & positioning research | P1 | Agent 09 | None | `VERIFIED_LOCAL` | `docs/COMPETITOR_ANALYSIS.md`, `docs/PRICING_RESEARCH.md` | Founder pricing decision |
| W1-SEO-01 | `robots.ts` & `sitemap.ts` excluding private routes | P1 | Agent 10 | W0-01 | `VERIFIED_LOCAL` | `src/app/robots.ts`, `src/app/sitemap.ts` | Build topic clusters & methodology pages (Wave 2) |
| W2-CONV-01 | Remove fabricated testimonials & `12,847` user counter | P0 | Agent 08 | Founder review | `NOT_STARTED` | Flagged in `src/app/page.tsx` L1582-1600 & `src/components/SocialProof.tsx` | Replace with transparent preview / real beta quotes |
| W2-LEG-01 | Instrument commercial licensing review (BFI-2-S, DTDD, AAS) | P0 | Agent 04 / Legal | None | `BLOCKED` | Documented in `docs/INSTRUMENT_LICENSING.md` | Author/counsel sign-off or swap to IPIP-NEO public domain |
| W2-QA-01 | Cross-browser Playwright & physical mobile verification | P0 | Agent 12 | Staging env | `NOT_STARTED` | Only unit/integration/build tests run in Wave 1 | Chromium/Firefox/WebKit + 360px–1920px sweeps |

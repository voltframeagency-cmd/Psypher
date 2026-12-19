# Psypher — Launch Blockers

- **Updated:** 2026-12-19
- **Severity:** `P0` = Must resolve before ANY public paid launch. `P1` = Strongly recommended before paid acquisition.

| ID | Severity | Blocker | Owner | Resolution Path |
|---|---|---|---|---|
| BLK-01 | **P0** | Fabricated testimonials (`Sarah K.`, `James R.`) and hardcoded `12,847` counter on `src/app/page.tsx` & `SocialProof.tsx` | Agent 08 / Founder | Remove immediately in Wave 2; replace with real beta quotes or transparent dossier preview |
| BLK-02 | **P0** | Commercial licensing unconfirmed for BFI-2-S (and DTDD, SD3, AAS-12) | Founder / IP Counsel | Obtain written commercial license OR migrate Quick Scan to public-domain IPIP items |
| BLK-03 | **P0** | Supabase migrations (`20261218` + `20261219`) not yet applied to staging/prod | Orchestrator / Founder | Configure `SUPABASE_SERVICE_ROLE_KEY`, run in staging, verify RLS & backfill |
| BLK-04 | **P0** | Production secrets missing (`PSYPHER_SESSION_SECRET`, `STRIPE_SECRET_KEY` test, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`) | Founder | Provision in staging environment first; keep `PSYPHER_ALLOW_LIVE_STRIPE` unset until launch |
| BLK-05 | **P0** | Legal pages missing (`/privacy`, `/terms`, `/refunds`, cookie notice, support contact, company registration info, age eligibility) | Founder / Legal Counsel | Draft & review with qualified counsel before accepting revenue |
| BLK-06 | **P0** | Final pricing model not selected | Founder | Choose from Models A–D in `PRICING_RESEARCH.md` (currently defaults to legacy `$20/$50/$100`) |
| BLK-07 | **P0** | No staging E2E verification of Stripe test webhooks, refunds, and Resend email delivery | Agent 03 / Agent 12 | Run Stripe CLI test lifecycle against staging once BLK-03/04 are ready |
| BLK-08 | **P1** | No cross-browser Playwright / physical mobile / Lighthouse QA executed yet | Agent 12 | Execute full Wave 3–4 browser & viewport suite |
| BLK-09 | **P1** | In-memory rate limiter is per-instance only | Agent 02 | Wire `public.check_rate_limit_persistent` RPC or Upstash Redis |
| BLK-10 | **P1** | Oversized components (`report/page.tsx` 2,604 lines, `page.tsx` 1,704 lines) & `neural_sequence` mobile payload | Agent 01 / Agent 13 | Modularize and compress in Wave 2–3 |
| BLK-11 | **P1** | Residual neural-metaphor copy (`page.tsx:1425`, `report/page.tsx:1800`) | Agent 04 / Agent 06 | Replace with grounded self-report wording |
| BLK-12 | **P2** | `Psypher-Staging-Review.zip` absent locally | Founder | Confirm whether any additional items existed beyond Wave 1 hardening |
| BLK-13 | **P2** | Concept C visual (`concept-c-cognitive-refraction`) hit Nano Banana 3 HTTP 503 capacity limit | Agent 07 | Retry generation when server capacity is available |

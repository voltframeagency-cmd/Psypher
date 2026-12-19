# Psypher — Launch Blockers

- **Updated:** 2026-12-19

| ID | Severity | Blocker | Status | Resolution Path |
|---|---|---|---|---|
| BLK-01 | ~~P0~~ | Fabricated testimonials (`Sarah K.`, `James R.`) and `12,847` counter | **`VERIFIED_LOCAL` (Resolved in Wave 2)** | Replaced with Evidence Before Purchase + synthetic sample dossier link |
| BLK-02 | **P0** | Commercial licensing unconfirmed for BFI-2-S / DTDD / SD3 / AAS-12 | `BLOCKED` | Choose: migrate to IPIP-50/NEO-120 + IPIP-HEXACO public domain (`INSTRUMENT_MIGRATION_FEASIBILITY.md`) or obtain written licenses |
| BLK-03 | **P0** | Supabase migrations (`20261218` + `20261219`) not yet run in staging/prod | `BLOCKED` | Deferred until founder provides staging credentials (Wave 4) |
| BLK-04 | **P0** | Staging/prod secrets missing (`PSYPHER_SESSION_SECRET`, Stripe test keys, Resend) | `BLOCKED` | Provision in staging env (keep `PSYPHER_ALLOW_LIVE_STRIPE` unset) |
| BLK-05 | **P0** | Legal pages are drafts lacking entity registration, governing law & counsel approval | `BLOCKED` | Counsel review of `/privacy`, `/terms`, `/refunds` + fill `[PLACEHOLDER]` fields |
| BLK-06 | **P0** | Final commercial pricing not approved | `BLOCKED` | Founder selects from `PRICING_RESEARCH.md` (currently test-mode `candidate_d_29_39`) |
| BLK-07 | **P0** | No live staging Stripe webhook/refund & Resend email E2E test | `NOT_STARTED` | Execute in Wave 4 |
| BLK-08 | **P1** | Playwright QA warnings: `/report?demo=true` mobile overflow (`49px–79px`), `/assessment` `360px` overflow (`22px`), 5 broken Big 5 SVGs, `/` HTTP 403 resource error, Firefox headless hang | `NOT_STARTED` | Fix in Wave 3 before release candidate |
| BLK-09 | **P1** | `public/assets/report/` weighs **`143.11 MB`** (uncompressed PNGs) | `NOT_STARTED` | Convert to WebP/AVIF & prune unused assets in Wave 3 |
| BLK-10 | **P1** | Physical iOS/Android device QA & Lighthouse field budgets | `NOT_STARTED` | Execute in Wave 4–5 |
| BLK-11 | **P2** | `preview-shadow-attach-sculptural` hit HTTP 503 on Nano Banana 3; `.jpg` renders need alpha extraction for transparent cutouts | `BLOCKED` | Retry image + add alpha-matte pipeline before mass generation |
| BLK-12 | **P2** | `Psypher-Staging-Review.zip` absent locally | `BLOCKED` | Confirm whether any unaddressed items existed beyond Waves 1–2 |

# Psypher — Decision Log

| Date | ID | Decision | Rationale | Status |
|---|---|---|---|---|
| 2026-12-19 | D-001 | Preserve pre-Wave 1 work as `c177671` on `feat/production-hardening-wave1` | Zero data loss; isolated from `master` | `VERIFIED_LOCAL` |
| 2026-12-19 | D-002 | Implement staging hardening directly (`Psypher-Staging-Review.zip` absent locally) | Mandate Section 5 fallback | `VERIFIED_LOCAL` |
| 2026-12-19 | D-003 | Signed HttpOnly cookies + URL token stripping | Prevents credential leakage in URLs/logs/referrers | `VERIFIED_LOCAL` |
| 2026-12-19 | D-004 | Keep `VRTX-88` codes strictly visual (`403` on unlock) | Only 712 combinations | `VERIFIED_LOCAL` |
| 2026-12-19 | D-005 | Block `sk_live_` / `rk_live_` keys unless opted in | Prevents accidental real charges | `VERIFIED_LOCAL` |
| 2026-12-19 | D-006 | Switch test-mode default to `candidate_d_29_39` (retire `legacy_20_50_100` as opt-in only) | Founder requested investigating Model D first and preventing `$20/$50/$100` from looking approved | `VERIFIED_LOCAL` |
| 2026-12-19 | D-007 | Eliminate `Math.random()` in `ReportEngine` (FNV-1a deterministic selection) | Reproducible reports | `VERIFIED_LOCAL` |
| 2026-12-19 | D-008 | Set `turbopack.root: __dirname` in `next.config.ts` | Eliminates multiple-lockfiles warning | `VERIFIED_LOCAL` |
| 2026-12-19 | D-009 | Retain EN/ES priority before PT/FR/DE | Psychometric translation requires validation | `IMPLEMENTED` |
| 2026-12-19 | D-010 | Purge fabricated testimonials & `12,847` counter; replace with synthetic sample dossier | Trust & consumer-protection compliance | `VERIFIED_LOCAL` |
| 2026-12-19 | D-011 | Approve **dual-theme visual exploration** (Concept A light, Concept B dark, Concept C prism) | Evaluate renders before mass-producing library | `VERIFIED_LOCAL` |
| 2026-12-19 | D-012 | Push isolated dev branches (`feat/production-hardening-wave1`, `feat/wave2-prestige-hardening`) while keeping `master` untouched at `31ec6e3` | Independent founder audit on GitHub | `VERIFIED_LOCAL` |
| 2026-12-19 | D-013 | Study public-domain instrument migration (`IPIP-50`/`IPIP-NEO-120`/`IPIP-HEXACO`) before buying commercial licenses | Long-term product independence | `VERIFIED_LOCAL` |

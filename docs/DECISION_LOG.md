# Psypher — Decision Log

| Date | ID | Decision | Rationale | Status |
|---|---|---|---|---|
| 2026-12-19 | D-001 | Preserve pre-Wave 1 uncommitted changes as commit `c177671` on `feat/production-hardening-wave1` | Zero data loss; isolates Wave 1 work from `master` | `VERIFIED_LOCAL` |
| 2026-12-19 | D-002 | Implement equivalent staging hardening directly when `Psypher-Staging-Review.zip` was not found locally | Per mandate Section 5 fallback rule | `VERIFIED_LOCAL` |
| 2026-12-19 | D-003 | Prefer signed HttpOnly session cookies over URL bearer tokens | Prevents credential leakage via browser history, logs, and referrers; strips `?token=`/`?recovery=` via `history.replaceState` | `VERIFIED_LOCAL` |
| 2026-12-19 | D-004 | Keep `VRTX-88` style codes strictly cosmetic (`403` on unlock) | Only 712 combinations — trivially brute-forceable | `VERIFIED_LOCAL` |
| 2026-12-19 | D-005 | Block `sk_live_` / `rk_live_` Stripe keys unless `PSYPHER_ALLOW_LIVE_STRIPE=true` | Prevents accidental real charges in dev/staging | `VERIFIED_LOCAL` |
| 2026-12-19 | D-006 | Maintain 5 configurable pricing profiles; default stays `legacy_20_50_100` | Final pricing explicitly deferred pending founder approval | `VERIFIED_LOCAL` |
| 2026-12-19 | D-007 | Eliminate `Math.random()` from `ReportEngine` using FNV-1a deterministic selection | Identical submissions must produce reproducible reports | `VERIFIED_LOCAL` |
| 2026-12-19 | D-008 | Set `turbopack.root: __dirname` in `next.config.ts` | Eliminates multiple-lockfiles warning caused by `C:\Users\mahdi\package-lock.json` | `VERIFIED_LOCAL` |
| 2026-12-19 | D-009 | Retain EN/ES priority before PT/FR/DE; do not replicate FileKit's 39-locale footprint | Psychometric translation requires validation beyond UI translation | `IMPLEMENTED` |
| 2026-12-19 | D-010 | Flag fabricated testimonials & `12,847` counter as P0 launch blocker | Trust and consumer-protection compliance | `IMPLEMENTED` |

# Psypher — Operating Cost Model (1,000 → 1,000,000 Monthly Visitors)

- **Updated:** 2026-12-19
- **Core Cost Advantage:** Report synthesis (`PsychologyEngine` + `ReportEngine`) is **100% deterministic** with **zero mandatory per-report LLM inference costs**. Visual assets are pre-generated reusable masters.

## Explicitly Labeled Modeling Assumptions
- Hosting: Vercel/Cloudflare-tier SaaS ($0–$20/mo starter → $20–$250/mo scaling + bandwidth)
- Database: Supabase ($0 Free dev → $25/mo Pro → $75–$250+/mo compute/storage at high scale)
- Email: Resend ($0 up to 3k/mo → $20/mo for 50k → $90–$350+/mo at high volume)
- Conversion assumptions (illustrative scenarios only, **NOT actuals**):
  - `10%` start assessment, `50%` complete = `5%` of visitors complete assessment
  - `2.5%` of completers purchase = `0.125%` visitor→buyer conversion (e.g., 1.25 orders per 1,000 visitors)
  - Illustrative price benchmark: `$29` (Model B/C flagship)
- Stripe fee: `~3.5% + $0.30` blended domestic/international card fee
- **CAC (Customer Acquisition Cost):** Excluded from infrastructure table below — tracked separately (`$0` organic; paid CAC depends entirely on Meta/Search auction costs).

## Monthly Infrastructure & Payment Cost Scenarios (USD/month, Excl. CAC & Tax)

| Monthly Visitors | Est. Orders (0.125% conv.) | Fixed Infra (Host + DB + Email) | Stripe Variable Fees (at $29) | Total Monthly Operating Cost | Est. Gross Revenue (at $29) | Note |
|---|---|---|---|---|---|---|
| 1,000 | ~1–2 | $0–$25 | ~$2–$3 | ~$2–$28 | ~$29–$58 | Free tiers cover pre-launch / organic beta |
| 10,000 | ~12–13 | $45–$65 | ~$16–$17 | ~$61–$82 | ~$348–$377 | Supabase Pro + Vercel Pro recommended |
| 50,000 | ~62–63 | $90–$140 | ~$82–$84 | ~$172–$224 | ~$1,798–$1,827 | Add Redis/persistent rate limiting & monitoring |
| 100,000 | ~125 | $140–$250 | ~$165 | ~$305–$415 | ~$3,625 | Optimize image sequence / CDN caching |
| 500,000 | ~625 | $350–$650 | ~$822 | ~$1,172–$1,472 | ~$18,125 | Dedicated DB sizing + CDN bandwidth budget |
| 1,000,000 | ~1,250 | $650–$1,200 | ~$1,644 | ~$2,294–$2,844 | ~$36,250 | Multi-region caching + formal support tooling |

## Cost Risks to Monitor
1. `public/assets/neural_sequence/` (240 frames) drives landing-page egress bandwidth if unoptimized — evaluate WebP/AVIF or lightweight video alternative in Wave 3.
2. Enabling mandatory Gemini calls per order would add variable API latency & cost; keep AI optional or clearly gated.

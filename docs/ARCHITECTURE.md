# Psypher — Architecture Specification

- **Updated:** 2026-12-19
- **Stack:** Next.js 16.2.2 (App Router, Turbopack), React 19.2.4, TypeScript 5, Tailwind CSS 4, Supabase (`@supabase/supabase-js`), Stripe (`stripe` v21), GSAP 3.14, Lenis, OGL.

## Route Inventory (26 Static/Dynamic Routes)
- Public Indexable: `/`, `/assessment`, `/assessments/quick`, `/robots.txt`, `/sitemap.xml`
- Private / `noindex`: `/checkout`, `/report`, `/unlock`, `/restore`, `/visual-gallery`, `/privacy` (draft), `/terms` (draft), `/refunds` (draft), `/_not-found`
- API Endpoints (`noindex`): `/api/assessment/audit`, `/api/assessment/save`, `/api/checkout`, `/api/checkout/verify`, `/api/generate-report`, `/api/privacy/delete`, `/api/recover`, `/api/report`, `/api/unlock`, `/api/webhook/stripe`

## Wave 2 Modularization Progress
- `src/app/report/page.tsx`: **2,604 → 2,172 lines**
  - Extracted `src/components/report/ReportIcons.tsx` (custom SVG marks, `SCHWARTZ_MAP`, `SCHWARTZ_QUADRANTS`, `DIMENSION_ASSETS`, `GEN_ASSETS`, `LoadingState`)
  - Extracted `src/components/report/ReportMockData.ts` (`MOCK_EXECUTIVE_SUMMARY`, `MOCK_Alpha_REPORT`, `MOCK_Beta_REPORT`)
- `src/app/page.tsx`: **1,721 → 1,207 lines**
  - Extracted `src/components/landing/FrameworkVisualMockups.tsx` (`MOCKUP_LAYERS`, `RadarChartSection`, `RingChartSection`, `ProgressBarSection`)
- `src/lib/security/rateLimit.ts`: Added `checkRateLimitPersistent` with Supabase RPC hook + memory fallback.
- `src/components/report/ShareableSnippet.tsx`: Supports `1:1`, `4:5`, `9:16` + Light/Dark themes without exposing private data.

## Remaining Technical Debt
1. Further decompose `src/app/report/page.tsx` (2,172 lines) into tab-specific components (`CoreTab`, `ShadowTab`, `SyncTab`) in Wave 3.
2. Consolidate legacy `src/lib/scoring.ts` (still imported only by `src/lib/ai/gemini.ts`).
3. Optimize `public/assets/report/` (143.11 MB uncompressed PNGs!) and `public/assets/neural_sequence/` (9.49 MB).
4. Wire `checkRateLimitPersistent` to live Supabase client once staging migrations run.

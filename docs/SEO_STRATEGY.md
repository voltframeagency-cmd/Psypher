# Psypher — SEO, AEO & GEO Strategy

- **Updated:** 2026-12-19

## Implemented Technical SEO Foundations (Wave 1)
- `src/app/robots.ts`: Allows `/`, `/assessment`, `/assessments/quick`; disallows `/report`, `/unlock`, `/restore`, `/checkout`, `/api/`.
- `src/app/sitemap.ts`: Lists only indexable public pages.
- `next.config.ts`: Enforces `X-Robots-Tag: noindex, nofollow, noarchive` on `/report`, `/unlock`, `/restore`, `/checkout`, and `/api/:path*` so private dossiers can never be indexed.

## Wave 2 Content Architecture Plan (Organic Acquisition Independent of Paid Ads)
- **Server-rendered public guides / topic clusters:**
  1. Big Five (OCEAN) traits & facets explained (with transparent IPIP / BFI methodology notes)
  2. Adult Attachment patterns in work & relationships
  3. Understanding Dark Triad traits without sensationalism or diagnosis
  4. Response consistency, uncertainty bands, and why single-score tests mislead
  5. Honest comparison pages (e.g., Big Five vs. MBTI-style typologies, Psypher methodology vs. free quizzes)
- **AEO / GEO readiness:** Concise definitions, FAQPage / Article JSON-LD structured data on public editorial pages, clear author/editorial attribution, real academic citations.
- **Strict Boundary:** Zero private user answers, scores, emails, or tokens exposed to crawlers or public sitemaps.

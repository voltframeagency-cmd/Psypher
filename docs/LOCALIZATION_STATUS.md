# Psypher — Localization Status

- **Updated:** 2026-12-19
- **Strategy:** Focused rollout (**EN → ES → PT → FR → DE**). Do NOT replicate FileKit's 39-locale matrix because psychometric instruments require semantic & measurement validation beyond UI translation.

| Locale | UI Copy | Questionnaire Items | Narrative Bricks & Synthesis | Psychometric Validation | Status |
|---|---|---|---|---|---|
| `en` (English) | Complete across main routes | 54 Quick + 150 Full + 27 SD3 (`src/config/questions.ts`) | `bricks.json`, `roles.json`, `engine.ts` | Empirical norms not yet collected | `VERIFIED_LOCAL` |
| `es` (Spanish) | Partial (some English UI labels in `report/page.tsx`) | `src/config/locales/es/questions.ts` | `locales/es/bricks.json`, `locales/es/liwc.ts`, `engine.ts` ES branches | **Not forward-backward validated** | `IMPLEMENTED` |
| `pt` (Portuguese) | Not started | Not started | Not started | Not started | `NOT_STARTED` |
| `fr` (French) | Not started | Not started | Not started | Not started | `NOT_STARTED` |
| `de` (German) | Not started | Not started | Not started | Not started | `NOT_STARTED` |

## Required Controls Before Publishing Non-English Paid Tiers
1. Full UI sweep to eliminate English leakage in Spanish report tabs, headers, and emails.
2. Independent native bilingual review + forward-backward translation check of all questionnaire items.
3. Explicit disclosure distinguishing translated interface copy from empirically validated instrument versions.
4. `hreflang` and localized sitemap entries only for completed, reviewed locales.

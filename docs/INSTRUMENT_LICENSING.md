# Psypher — Instrument Licensing & Provenance Matrix

- **Updated:** 2026-12-19
- **Status:** `BLOCKED` pending qualified legal / copyright review before commercial sales.

> This document is an engineering risk inventory, **not legal advice**. Obtain written confirmation from qualified IP counsel or instrument authors prior to accepting commercial revenue.

| Instrument / Asset | Where Used | Original Authors / Source | Known Licensing Notes | Commercial Risk | Action Required |
|---|---|---|---|---|---|
| **BFI-2-S (30 items)** | `QUICK_SCAN_QUESTIONS` Q1–Q30 | Soto & John (2017) | Commonly distributed freely for **non-commercial research**; commercial use often requires explicit permission/license from authors | **HIGH** | Obtain written commercial license OR replace with **IPIP-NEO** public-domain items |
| **IPIP-NEO-120 style items** | `FULL_DECODE_QUESTIONS` Q55–Q150 | International Personality Item Pool (Goldberg / Johnson) | IPIP items are explicitly placed in the **public domain**; attribution recommended | Low | Verify exact item wording matches canonical IPIP public-domain pool (note Q139/140/142 were edited in Wave 1 and need provenance check) |
| **DTDD (Dirty Dozen, 12 items)** | `QUICK_SCAN_QUESTIONS` Q31–Q42 | Jonason & Webster (2010) | Academic publication; commercial licensing status unconfirmed | **MEDIUM** | Confirm commercial permission or review open-access alternatives |
| **SD3 (Short Dark Triad, 27 items)** | `SD3_QUESTIONS` Q151–Q177 | Jones & Paulhus (2014) | Academic scale; commercial permission unconfirmed | **MEDIUM** | Confirm commercial permission before exposing SD3 in paid tiers |
| **AAS-12 / RAAS (12 items)** | `QUICK_SCAN_QUESTIONS` Q43–Q54 | Collins & Read (1990) / Collins (1996) | Academic research distribution; commercial terms unconfirmed | **MEDIUM** | Confirm commercial permission from author / copyright holder |
| **LIWC-style Word Lists** | `src/lib/psychology/scoring.ts`, `src/config/locales/es/liwc.ts` | Internal compact word lists | Official LIWC dictionaries are proprietary & licensed; Psypher uses small custom word lists and must NOT claim official LIWC® affiliation | **MEDIUM** | Rename references from `"LIWC-derived"` to `"lexical marker dictionary"` & confirm zero copied proprietary dictionary entries |
| **Jungian / MBTI-style Labels** | `src/lib/psychology/scoring.ts` (`getTypeLabel`) | Public-concept 4-letter codes derived from BFI | **MBTI®** and **Myers-Briggs®** are registered trademarks; do not use trademarked names or official type-name trademarks | Low–Medium | Audit labels for trademark safety; keep explicitly labeled `"BFI-Derived Cognitive Preference"` |
| **Schwartz Values Labels** | `scoring.ts` & `report/page.tsx` | Conceptual 10-value framework (no PVQ items administered) | Conceptual taxonomy used as derived heuristic | Low | Disclose derived nature; do not claim PVQ administration |
| **Spanish Translations** | `src/config/locales/es/*` | Internal draft translations | Translated UI/items have NOT undergone forward-backward psychometric validation | **MEDIUM** | Label Spanish version as beta translation until validated |

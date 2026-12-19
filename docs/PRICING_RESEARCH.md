# Psypher — Pricing Research & Experimentation Plan

- **Updated:** 2026-12-19
- **Status:** `TEST_MODE_CONFIGURABLE` — **FINAL PRICING HAS NOT BEEN SELECTED.**

All code uses `PSYPHER_PRICING_PROFILE` (`src/config/pricing.ts`) so candidates can be tested safely in test mode without hardcoding prices.

## Key Market Anchor Ranges (from `COMPETITOR_ANALYSIS.md`)
- Entry reports: **$9.95** (`Understand Myself`) → **$19** (`VIA Top 5`, `Truity`)
- Flagship single-person comprehensive reports: **$29** (`16Personalities` suite, `Truity`, `HIGH5`) → **$49** (`TraitLab Plus`, `VIA Total 24`)
- Multi-profile / large bundles: **$49–$100** (`16Personalities Pro` ~$99, `Personality Hacker` $67)

## Assumptions for Illustrative Economics (Explicitly Labeled)
- **Payment processing:** ~`2.9% + $0.30` domestic Stripe card (higher ~`4.4%+` international/FX).
- **Refund / dispute allowance:** `3%–6%` of gross revenue (conservative assumption for digital self-discovery products).
- **Marginal hosting/email/deterministic report cost:** `< $0.05` per order (zero mandatory LLM inference per report).
- **VAT / Sales Tax:** EU/UK VAT (17%–27%) reduces net realized price if tax-inclusive, or adds friction if tax-exclusive; **must configure Stripe Tax before launch**.
- **Conversion range (illustrative hypothesis only — NOT measured Psypher data):** `1.5%–4.5%` of completed free previews depending on price point and trust polish.

## Scenario Comparison (Models A–F)

| Model | Structure | Profile ID | Illustrative Gross AOV | Est. Net / Order (after ~3.5%+$0.30 & 4% refund) | Strategic Trade-offs |
|---|---|---|---|---|---|
| **A** | Free preview / **$19** full | `candidate_a_19` | $19.00 | ~$17.28 | Highest likely conversion; thin CAC tolerance for paid ads ($8–$14 max break-even CAC) |
| **B** | Free preview / **$29** full | `candidate_b_29` | $29.00 | ~$26.53 | Matches mainstream flagship anchor (`16Personalities`, `Truity`, `HIGH5`); cleanest single-choice decision |
| **C** | Free / **$19** Basic / **$29** Deep / **$49** Compat | `candidate_c_19_29_49` | ~$28–$35 (mix-dependent) | ~$25.60–$32.00 | Strong Good/Better/Best anchoring around $29; watch Basic cannibalization of Deep |
| **D** | Free / **$29** Deep / **$39** Compat | `candidate_d_29_39` | ~$31–$35 | ~$28.40–$32.00 | Zero low-tier cannibalization; low +$10 upgrade friction for partner comparison |
| **E (Legacy)** | **$20** Core / **$50** Dossier / **$100** Exec | `legacy_20_50_100` | ~$45–$60 (if purchased) | ~$41.50–$55.50 | High CAC tolerance, but $50 solo risks conversion drop vs TraitLab ($49 lifetime incl. monthly re-assessments) & 16P ($29) unless perceived value is exceptional |
| **F** | Regional PPP pricing | Future config | Market-dependent | Market-dependent | Justified for ES/PT/LATAM once EU/US baseline converts; requires Stripe multi-currency + geo pricing |

## Research Recommendation (Pending Founder Approval)
- **Primary test recommendation:** Start organic validation with **Model C (`$19 / $29 / $49`)** or **Model D (`$29 / $39`)** — highest alignment with direct B2C anchors while protecting contribution margin and avoiding subscription backlash.
- **Experimentation Plan:** Measure (1) free preview → checkout click-through, (2) checkout completion %, (3) revenue per 1,000 assessment completers, (4) refund rate at 30 days, and (5) compatibility invite rate.
- **Founder Action Required:** Select initial test-mode profile before Wave 4 staging acceptance.

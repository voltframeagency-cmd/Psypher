# Psypher — Pricing Research & Experimentation Plan

- **Updated:** 2026-12-19
- **Status:** `TEST_MODE_CONFIGURABLE` — **FINAL PRICING HAS NOT BEEN SELECTED.**
- **Active Test Default:** `candidate_d_29_39` (**$29 Deep / $39 Compatibility**) — replaced `legacy_20_50_100` in Wave 2 so legacy placeholder prices cannot accidentally appear as an approved offer.

## 1. Key Market Anchor Ranges (from `COMPETITOR_ANALYSIS.md`)
- Entry reports: **$9.95** (`Understand Myself`) → **$19** (`VIA Top 5`, `Truity`)
- Flagship single-person comprehensive reports: **$29** (`16Personalities` suite, `Truity`, `HIGH5`) → **$49** (`TraitLab Plus`, `VIA Total 24`)
- Multi-profile / large bundles: **$49–$100** (`16Personalities Pro` ~$99, `Personality Hacker` $67)

## 2. Explicit Modeling Assumptions (Illustrative — NOT Actual Psypher Data)
- **Stripe blended fee:** `~3.5% + $0.30` per order (mix of domestic & international cards)
- **Refund / dispute reserve:** `4%` of gross revenue
- **Marginal infra/email/deterministic report cost:** `< $0.05` / order (zero mandatory LLM inference)
- **EU/UK VAT / Sales Tax:** Must configure Stripe Tax prior to live launch (17%–27% impact if tax-inclusive)

## 3. Deep Dive: Founder-Prioritized Model D ($29 / $39) vs. Model C ($19 / $29 / $49)

### The 32.8% Compatibility Discount Analysis
If **Compatibility** includes **two complete Deep Reports** plus the dyadic comparison layer:
- Two standalone Deep Reports = `$29 × 2 = $58`.
- **At `$39` (Model D):** `$39` is a **32.8% discount** (`-$19` savings) vs. two standalone Deep Reports — essentially `+$10` incremental over a single `$29` report.
  - *Pros:* Very simple 2-option decision; low psychological friction to add a partner; strong viral invitation potential (buyer invites partner → organic brand exposure!).
  - *Risks:* Lower gross contribution per dyadic order (`~$35.78` net after Stripe + 4% refund vs. `~$45.03` net at `$49`).
- **At `$49` (Model C or Modified D `$29 / $49`):** `$49` is a **15.5% discount** (`-$9` savings) vs. two standalone Deep Reports (`$58`), yielding **`+$9.25` more net contribution per Compatibility order** than `$39`!
  - *Pros:* Preserves perceived prestige of two complete dossiers; matches `TraitLab Plus` ($49) anchor; higher break-even CAC.
  - *Risks:* Introducing a `$19 Basic` tier (Model C) can cannibalize `$29 Deep` buyers who would otherwise have paid `$29`.

### Illustrative Revenue per 1,000 Assessment Completers (Excl. Tax & CAC)

| Structure | Mix Scenario (Low/Base/High) | Est. Conv. (Completer→Paid) | Blended Gross AOV | Est. Net / Order | Est. Net Rev / 1,000 Completers |
|---|---|---|---|---|---|
| **Model D (`$29 / $39`)** | 70% Deep / 30% Compat | `3.0%` (simpler choice) | **$32.00** | ~$29.30 | **~$879** |
| **Model D (`$29 / $39`)** | 55% Deep / 45% Compat (high partner attach) | `3.2%` | **$33.50** | ~$30.69 | **~$982** |
| **Modified D (`$29 / $49`)** | 75% Deep / 25% Compat | `2.8%` | **$34.00** | ~$31.15 | **~$872** |
| **Modified D (`$29 / $49`)** | 65% Deep / 35% Compat | `2.8%` | **$36.00** | ~$33.00 | **~$924** |
| **Model C (`$19 / $29 / $49`)** | 40% Basic / 45% Deep / 15% Compat (cannibalized) | `3.3%` | **$28.00** | ~$25.60 | **~$845** |
| **Model C (`$19 / $29 / $49`)** | 25% Basic / 55% Deep / 20% Compat | `3.3%` | **$30.50** | ~$27.91 | **~$921** |

### Strategic Recommendation (Pending Founder Approval)
- **Test Candidate 1:** Start organic validation with **`Model D ($29 / $39)`** (already active as `candidate_d_29_39` test default) **to maximize conversion simplicity & partner-invite virality**, then A/B test **`Modified D ($29 / $49)`** once ≥ 200 checkout visits are reached.
- Avoid `$19 Basic` initially unless exit-intent data shows significant price sensitivity below `$29` (reduces cannibalization and keeps dossier prestige high).

## 4. All Profiles Available in `src/config/pricing.ts`
- `candidate_d_29_39` *(active test-mode default)*: `$29 Deep / $39 Compatibility`
- `candidate_c_19_29_49`: `$19 Basic / $29 Deep / $49 Compatibility`
- `candidate_b_29`: `$19 Core / $29 Flagship / $49 Exec`
- `candidate_a_19`: `$19 Full / $49 Exec`
- `legacy_20_50_100`: *(deprecated placeholder, opt-in only)*

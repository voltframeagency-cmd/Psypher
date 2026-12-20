# Psypher Report Quality Laboratory — 1,000-Profile Synthetic Audit

> **Seed:** `20261220` · **Total Synthetic Profiles:** `1000` · **Generated:** 2026-12-20T08:19:47.974Z
>
> **Scientific Caveat:** Synthetic fixture diversity tests software determinism, score-to-narrative traceability, contradiction absence, and recommendation branching. It **cannot** establish empirical psychometric validity, real-world population distributions, normative accuracy, or customer satisfaction.

## 1. Corpus Composition (9 Strata)

| Stratum | Count |
|---|---:|
| `balanced` | 120 |
| `extreme` | 120 |
| `opposing` | 120 |
| `mixed` | 160 |
| `neutral` | 80 |
| `missing_optional` | 120 |
| `near_threshold` | 120 |
| `low_variance` | 80 |
| `identical_repeats` | 80 |

## 2. Twelve Automated Quality Metrics

| # | Metric | Measured Result |
|---:|---|---|
| 1 | Exact Sentence Repetition | 1680 unique / 13604 total occurrences (repetition ratio: `0.8765`) |
| 2 | Narrative Similarity (Opposing Pairs) | Mean Jaccard `0.443`, Median `0.4434`, P95 `0.5934`, Max `0.7622` (60 pairs) |
| 3 | Contradictory Interpretations | **0** |
| 4 | Unsupported Psychological Claims | **0** |
| 5 | Score-to-Narrative Consistency | **3401/3401** (`100.0%`) |
| 6 | Missing-Data Handling | **120/120** passed |
| 7 | Deterministic Reproducibility | **40/40** byte-identical pairs |
| 8 | Recommendation Diversity | **197** unique playbook items, **16** unique 7-day experiments (3000 slots) |
| 9 | Trait Interaction Coverage | **12** distinct interaction rules fired |
| 10 | EN/ES Parity (100 stratified) | Scores: 100/100, Interactions: 100/100, Sections: 100/100, EN header leaks: **0** |
| 11 | Small-Delta Sensitivity (25 profiles) | Mean Jaccard distance `0.0179`, contradictions introduced: **0** |
| 12 | Large-Delta Sensitivity (25 inverted) | Mean Jaccard distance `0.3336`, Min `0.0411`, Recommendations changed: **25/25** |

## 3. Most Repeated Passages (Separated from Justified Disclaimers)

### Narrative Passages (Top 10)

| Count | Share | Passage |
|---:|---:|---|
| 704 | 70.4% | That contrast anchors your day-to-day adaptation style. |
| 680 | 68.0% | With a Fearful-Avoidant pattern, you value connection while protecting autonomy when emotional expectations intensify. |
| 680 | 68.0% | With a Fearful-Avoidant pattern, delegate one meaningful milestone with a single pre-agreed check-in instead of continuous oversight. |
| 662 | 66.2% | You tend to process decisions through quiet internal deliberation before committing publicly. |
| 338 | 33.8% | You tend to refine decisions through active dialogue and real-time alignment. |
| 313 | 31.3% | Interpersonally (Agreeableness 50%), you shift pragmatically between directness and collaboration depending on context. |
| 298 | 29.8% | Your emotional regulation (50% stability, 50% sensitivity) balances responsiveness and composure across everyday friction. |
| 290 | 29.0% | **Core Contrast: Openness vs. |
| 277 | 27.7% | Initiate one direct check-in on a minor disagreement this week rather than deferring it (ISFP internal processing check). |
| 175 | 17.5% | Your moderate strategic pragmatism score (50%) indicates a preference for direct clarity and transparent agreements over indirect maneuvering. |

### Justified Scientific Uncertainty Disclaimers

_None matched in executive summary section._

## 4. Worst-Performing High-Overlap Opposing Pairs

| Pair | BFI L1 Delta | Jaccard Similarity |
|---|---:|---:|
| `opp_pair_04_a` vs `opp_pair_04_b` | 108 pts | `0.7622` |
| `opp_pair_43_a` vs `opp_pair_43_b` | 83 pts | `0.7041` |
| `opp_pair_15_a` vs `opp_pair_15_b` | 49 pts | `0.5934` |
| `opp_pair_51_a` vs `opp_pair_51_b` | 99 pts | `0.5914` |
| `opp_pair_52_a` vs `opp_pair_52_b` | 150 pts | `0.5684` |

## 5. Trait Interaction Rule Coverage

| Rule ID | Fires (of 1,000) |
|---|---:|
| `trait_contrast_baseline` | 992 |
| `high_m_avoidant` | 145 |
| `high_e_low_a` | 31 |
| `high_o_low_c` | 29 |
| `low_e_low_a` | 25 |
| `high_n_low_p` | 23 |
| `low_e_high_o` | 22 |
| `low_o_high_c` | 21 |
| `low_n_low_a` | 20 |
| `high_a_anxious` | 18 |
| `high_o_high_c` | 15 |
| `high_c_high_n` | 12 |

## 6. Wave 3E Fixes Verified by This Lab

- Fixed `normalizeTraitPct` scale-inference bug in `src/lib/psychology/engine.ts` caught by this lab (`opp_pair_54_b` previously corrupted a normalized `4%` Openness score into `75%` because `score <= 5` was misread as a 1–5 Likert value). Scale origin is now derived explicitly from `HybridReport` field names.
- Fixed `playbook2` static boilerplate in `src/lib/psychology/engine.ts` with genuinely score-grounded recommendations tied directly to Openness, Conscientiousness, Neuroticism, Machiavellianism, Agreeableness, and Extraversion.
- Fixed `playbook3` catch-all branching across Avoidant, Anxious, high-Shadow, low-Extraversion, and Secure baselines.
- Fixed subtle bug where `"Insufficient data".includes("I")` could falsely route missing cognitive wiring into the introverted (`I`) branch.
- Restricted `/internal/report-comparator` behind `isInternalToolAuthorized()` so production builds do not expose internal QA tools.

## 7. Recommended Next Improvements (Wave 4)

- Expand `playbook1` and `playbook2` into domain-pair matrices (including Dark Triad × Attachment × Neuroticism) to reduce opposing-pair overlap further without hollow paraphrasing.
- Add empirical human-subject pilot review once commercial licensing or modular IPIP-NEO-120 migration proceeds.
- Pair synthetic diversity metrics with anonymized comprehension & perceived-specificity ratings from consenting validation participants.

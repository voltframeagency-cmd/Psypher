# Psypher Report Quality Laboratory — Wave 4A Audit (1,000 Profiles + Coverage + Mutations)

> **Seed:** `20261220` · **Total Synthetic Profiles:** `1000` · **Generated:** 2026-12-20T09:53:11.012Z
>
> **Scientific Caveat:** Synthetic fixture diversity tests software determinism, numerical traceability, contradiction detection, and recommendation branching. It **cannot** establish empirical psychometric validity, real-world population distributions, normative accuracy, or customer satisfaction.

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

## 2. Full Numerical Coverage Accounting & Evidence Integrity

| Coverage Metric | Result |
|---|---:|
| Total displayed numerical claims scanned (`\d+%`, `\d+/100`) | **12291** |
| Validated against authoritative report model | **12183** |
| Explicitly allowlisted non-score instructional literals | **108** |
| Unrecognized numerical claims (silent drop = forbidden) | **0** |
| Mismatched numerical claims | **0** |
| Insights missing structured `EvidenceReference` | **0** |

## 3. Automated Quality Metrics

| # | Metric | Measured Result |
|---:|---|---|
| 1 | Exact Sentence Repetition | 1682 unique / 13605 total occurrences (ratio: `0.8764`) |
| 2 | Narrative Similarity (Opposing Pairs) | Mean Jaccard `0.443`, Median `0.4434`, P95 `0.5934`, Max `0.7622` |
| 3 | Semantic Contradictions | **0** |
| 4 | Unsupported Clinical / Legacy Claims | **0** |
| 5 | Score-to-Narrative Pattern Consistency | **3401/3401** (`100.0%`) |
| 6 | Missing-Data Handling | **120/120** passed |
| 7 | Deterministic Reproducibility | **40/40** byte-identical pairs |
| 8 | Recommendation Diversity | **197** unique playbook items, **16** interaction experiments, **11** 6-field structured experiments |
| 9 | Trait Interaction Coverage | **12** distinct interaction rules fired |
| 10 | EN/ES Parity (100 stratified) | Scores: 100/100, Interactions: 100/100, Sections: 100/100, EN header leaks: **0** |
| 11 | Small-Delta Sensitivity (25 profiles) | Mean Jaccard distance `0.0179`, contradictions: **0** |
| 12 | Large-Delta Sensitivity (25 inverted) | Mean Jaccard distance `0.3336`, Min `0.0411`, Recs changed: **25/25** |

## 4. Mutation Testing Verification (Defect Detection Proof)

| Mutation Case | Detected | Evidence |
|---|---|---|
| `corrupted_openness_score_plus_25pct` | **YES** | `mismatchedClaims=1` |
| `unrecognized_fabricated_metric_94pct` | **YES** | `unrecognizedNumericalClaims=1` |
| `injected_high_n_composure_contradiction` | **YES** | `contradictions=1` |
| `injected_clinical_diagnosis_claim` | **YES** | `unsupportedHits=3` |
| `stripped_evidence_reference_detected` | **YES** | `missingEvidence=1` |

**Overall Mutation Detection Rate:** `5/5` (`100%`)

## 5. IPIP-NEO-120 Identical-Domain / Divergent-Facet Differentiation

| Metric | Person A (`warm-connector`) vs Person B (`assertive-driver`) |
|---|---|
| Broad Extraversion domain score | **79%** vs **79%** (identical = `true`) |
| Executive + Interaction Jaccard distance | **`0.4636`** (threshold ≥ `0.25`) |
| Distinct top-5 facets | **5** |
| Distinct triggered interaction IDs | `ext_assertive_driver`, `assertive_unfiltered` |

## 6. Real Bugs Caught & Fixed by This Laboratory

- **Wave 3E (`engine.ts`):** `normalizeTraitPct` previously misread normalized `4%` Openness as a 1–5 Likert score and wrote `75%` in executive copy. Fixed by explicit scale-origin detection from field shape.
- **Wave 4A (`interactions.ts`):** Full 12,291-token coverage scan caught the **exact same `val > 5` bug** still hiding inside `interactions.ts` (`opp_pair_54_b` rendered `Openness 75%` instead of `4%` inside `KEY INTERACTION`). Fixed identically.
- **Wave 4A (`quality-lab.ts`):** Mutation testing caught a trailing `\b` regex bug after `%` that skipped tokens followed by punctuation (e.g. `94%.`, `75%,`). Fixed to scan all `\b\d{1,3}(?:%|\/100(?!\d))` occurrences.
- **Wave 4A (`engine.ts`):** Fixed stray leading whitespace before `## THE PSYPHER FRAMEWORK` header caught by EN/ES section-parity check.

## 7. Before vs. After Narrative Personalization (Wave 3E → Wave 4A)

- **Before (static `playbook2`):** `"Share one uncertain assumption with a trusted peer and invite a specific counter-argument."` (identical across contrasting profiles).
- **After (6-field `StructuredExperiment` library — 24 templates):** Every experiment carries (1) live `EvidenceReference[]`, (2) concrete activity, (3) realistic time commitment, (4) observable outcome, (5) reflection question, and (6) explicit `whenUnsuitable` guardrail.

## 8. Worst-Performing High-Overlap Opposing Pairs

| Pair | BFI L1 Delta | Jaccard Similarity |
|---|---:|---:|
| `opp_pair_04_a` vs `opp_pair_04_b` | 108 pts | `0.7622` |
| `opp_pair_43_a` vs `opp_pair_43_b` | 83 pts | `0.7041` |
| `opp_pair_15_a` vs `opp_pair_15_b` | 49 pts | `0.5934` |
| `opp_pair_51_a` vs `opp_pair_51_b` | 99 pts | `0.5914` |
| `opp_pair_52_a` vs `opp_pair_52_b` | 150 pts | `0.5684` |

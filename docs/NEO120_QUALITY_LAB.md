# IPIP-NEO-120 Quality Laboratory V2 Report

- **Generated:** 2026-12-20T14:14:24.694Z
- **Profiles Audited:** **1000** deterministic 120-item profiles across **9** strata
- **Full EN Reports Audited:** **1000**
- **Full ES Reports Audited:** **250**
- **Scope Disclaimer:** This laboratory verifies **software determinism, evidence traceability, numerical integrity, localization hygiene, and mutation detection**. It does **NOT** establish empirical psychometric validity (internal reliability, test-retest stability, or real-cohort norms).

## 1. Stratum Coverage

| Stratum | Profiles |
|---|---:|
| `extreme` | 100 |
| `balanced` | 120 |
| `facet_isolated` | 120 |
| `opposing_facets` | 120 |
| `identical_domain_divergent_facets` | 120 |
| `partial` | 120 |
| `near_threshold` | 120 |
| `missing` | 90 |
| `invalid` | 90 |

## 2. Full-Report Audit Metrics (Domains + 30 Facets + Interactions + Playbook)

| Check | Result |
|---|---|
| Broad numerical tokens scanned (`%`, `/100`, spreads, decimals, ratios, ranges) | **51 053** |
| Unrecognized numerical tokens | **0** |
| Balanced-band misclassifications | **0** |
| Missing `EvidenceReference` entries | **0** |
| Unavailable values presented as measured | **0** |
| Unsupported population-relative claims (EN) | **0** |
| Cross-language EN leaks inside ES reports | **0** |
| Out-of-range / invalid score transformations | **0** |

## 3. 9-Case Mutation Testing Proof

| Mutation Case | Detected | Evidence |
|---|---|---|
| `misclassified_balanced_facet` | **YES** | `balancedMisclassifications=1` |
| `incorrect_reverse_scoring` | **YES** | `invalidReverseOrTransformHits=1` |
| `incorrect_domain_mapping` | **YES** | `invalidReverseOrTransformHits=1` |
| `missing_evidence_reference` | **YES** | `missingEvidenceCount=1` |
| `unsupported_population_comparison` | **YES** | `populationClaimHits=1` |
| `unavailable_value_presented_as_measured` | **YES** | `unavailableAsMeasuredCount=1` |
| `cross_language_inconsistency_en_leak_in_es` | **YES** | `crossLanguageLeaks=1` |
| `fabricated_behavioral_claim` | **YES** | `unrecognizedTokens=2` |
| `incorrect_score_transformation` | **YES** | `invalidReverseOrTransformHits=1` |
| `accusatory_or_clinical_claim` | **YES** | `accusatoryOrClinicalHits=1` |
| `invalid_sculpture_asset_path` | **YES** | `invalidSculptureAssetHits=2` |

**Overall Mutation Detection Rate:** **11/11** (100%)

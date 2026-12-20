# Psypher — Psychometric Integrity Report

- **Updated:** 2026-12-19
- **Status:** Five-dimensional integrity audit completed locally (`VERIFIED_LOCAL` for code changes; empirical/licensing reviews remain open).

## Five-Dimensional Audit Summary

| Dim | Original Overclaim | Remediation Status | Code Evidence |
|---|---|---|---|
| 1 | `mlGVAR` stress-state overlay implying longitudinal time-series | `VERIFIED_LOCAL` | Renamed to `LongitudinalNetworkEngine` (unused on onboarding); UI rebranded to **Pressure Response Contrast** (illustrative trait-stress offset). |
| 2 | Unqualified "95% Confidence Interval" implying internal norms | `VERIFIED_LOCAL` | Rebranded to **Reference-Based Uncertainty Band** citing published external Cronbach's α & variability in `ConfidenceBand.tsx` & `psychometrics.ts`. |
| 3 | "Language Fingerprint" from pre-written SJT choices | `VERIFIED_LOCAL` | Rebranded to **Response Framing Profile** (Scenario-Language Preference Matrix). |
| 4 | Brute-forceable `VRTX-88` as credential | `VERIFIED_LOCAL` | 256-bit tokens, SHA-256 digests, HttpOnly cookies, `403` on clearance codes. |
| 5 | Clinical / diagnostic framing across copy & prompts | `VERIFIED_LOCAL` | Clinical terminology removed from `engine.ts`, `dynamics.ts`, `ShadowSection.tsx`, `CongruencySection.tsx`, `ai/prompts.ts`, `ai/gemini.ts`, `scoring.ts` (except explicit `"not clinical or diagnostic norms"` disclaimer). |

## Wave 1 Code Corrections
- Fixed `"LATEX"` typos in `src/config/scenarios.ts` (Q1 and Q3 context headers → `"MATRIX"`).
- Replaced 3 duplicate item texts in `src/config/questions.ts` (`FULL_DECODE_QUESTIONS` IDs 139, 140, 142 duplicated 65, 75, 98).
- Incorporated `DEPENDENCY` alongside `CLOSENESS` in `PsychologyEngine.calculateAttachmentStyle()` (`0.7 * Closeness + 0.3 * Dependency`).
- Added explicit `measurementProvenance` & `completionMetrics` to every `HybridReport`:
  - `measured`: `bfi2s`, `darkTriad`, `attachment`
  - `measured_scenario_preference` / `measured_text_sample` / `not_provided`: `responseFraming`
  - `derived_from_bfi`: `cognitiveWiring`, `resilienceIndex`
  - `derived_heuristic`: `schwartzProxy`
  - `illustrative_contrast`: `pressureContrast`
- Removed all `Math.random()` calls from `ReportEngine` and added `buildEvidenceSynthesis()` answering what was indicated, supporting scores, advantage, limiting context, practical experiment, and uncertainty boundary.

## Important Transparency Note: 54-Item Quick Scan Coverage
The 54-item Quick Scan **directly administers** BFI-2-S (30 items), DTDD (12 items), and AAS-12 (12 items). It does **NOT** directly administer PVQ/Schwartz Values items or an MBTI/Jungian instrument — those sections are **derived heuristics** and are now tagged accordingly in `measurementProvenance`.

## Empirical Validation Roadmap (Post-MVP / Not Yet Started)
1. Collect consented anonymized baseline cohort (n ≥ 300) to compute internal Cronbach's α / McDonald's ω and test-retest stability.
2. Validate whether Response Framing scenario weights correlate with free-text linguistic markers.
3. Replace illustrative static Pressure Response Contrast offsets (`-8/-6/-10/-12/+15`) or clearly label them as conceptual prompts.
4. Conduct DIF & fairness checks across demographic subgroups (once consented optional demographics exist).

## Wave 3B — Provenance Wiring & Fallback Purge (2026-12-20)
- Added `src/lib/psychology/provenance.ts` with 4 canonical classifications (`Directly assessed`, `Derived interpretation`, `Illustrative model`, `Insufficient information`) and zero-safe `asFiniteNumber()`.
- Added `src/components/report/ProvenanceBadge.tsx` and rendered it on every report section (`Executive Summary`, `Response Consistency`, `Personality Architecture`, `Pressure Contrast`, `Shadow Index`, `Core Drivers / Schwartz`, `Relational Resonance`, `Cognitive Wiring`, `Response Framing`).
- Removed ALL unsafe `|| 50`, `|| 78`, and `|| "INTJ"` fallbacks in `report/page.tsx`, `ArchitectureRadar.tsx`, `SchwartzCircumplex.tsx`, and `engine.ts`.
- Added experimental modular architecture scaffold (`IPIP-50` vs `IPIP-NEO-120`) behind dev-only flag; see `docs/MODULAR_PSYCHOMETRIC_ARCHITECTURE.md`.
- Regression suites: `provenance-fallbacks-validation.ts` (5/5), `modular-psychometrics-validation.ts` (5/5), `marketing-preview-consistency.ts` (6/6).

## Wave 3D — Evidence-Traceable Trait Interactions & Comparator (2026-12-20)
- Created `src/lib/psychology/interactions.ts` (11+ deterministic EN/ES interaction rules spanning Big Five pairs, Dark Triad contrasts, and Attachment interactions; every insight cites exact numeric percentages and includes advantage, blind spot, and a 7-day experiment).
- Wired `generateTraitInteractions` into `ReportEngine.assembleHybridReport` and `ReportEngine.generateDeterministicExecutiveSummary`.
- Built internal synthetic comparator `/internal/report-comparator` (`noindex`, 8 fixed synthetic profiles, score deltas, provenance, identical-sentence audit, contradiction flags, missing-data flags).
- First comparator audit (`Divergent Explorer` vs `Vigilant Builder`) showed **`7` distinct interactions, `0` contradictions, and `1` identical playbook sentence** (*"Share one uncertain assumption with a trusted peer and invite a specific counter-argument."* — queued for parameterization).
- Expanded experimental dev-only modular track (`/assessments/modular`, 7 modules, full 50-item Goldberg IPIP-50 bank, 30-facet IPIP-NEO-120 spec, completion burden & abandonment risk table).

## Wave 3E — 1,000-Profile Quality Lab, Scale-Origin Bugfix & Authoritative IPIP-NEO-120 (2026-12-20)
- Built deterministic 1,000-profile Report Quality Laboratory (`src/lib/psychology/quality-lab.ts`, `src/tests/report-quality-lab.ts`, `docs/REPORT_QUALITY_LAB.md`) covering 9 strata and 12 automated quality metrics.
- **Real bug caught & fixed:** `normalizeTraitPct` in `src/lib/psychology/engine.ts` previously assumed `score <= 5` meant a raw 1–5 Likert value, silently corrupting normalized `4%` Openness (`opp_pair_54_b`) into `75%` in narrative copy. Scale origin is now determined strictly from `HybridReport` field shape (`Openness`/`Machiavellianism` vs `OPEN_MINDEDNESS`/`MACHIAVELLIANISM`).
- Fixed `"Insufficient data".includes("I")` bug in `engine.ts` so missing cognitive wiring is never misrouted into the introverted branch.
- Replaced static `playbook2` boilerplate and expanded `playbook3` branching with genuinely score-grounded recommendations tied directly to Openness, Conscientiousness, Neuroticism, Machiavellianism, Agreeableness, Extraversion, Attachment, and Shadow averages.
- Lab results after fixes: **3,401/3,401 (`100.0%`) score-to-narrative consistency**, **0 contradictions**, **0 unsupported claims**, **120/120 missing-data safety**, **40/40 byte-identical repeat pairs**, **197 unique playbook items**, **100/100 EN/ES parity** (`0` English header leaks), large-delta mean Jaccard distance `0.3336` vs small-delta `0.0179` (`25/25` recommendations changed).
- Restricted `/internal/report-comparator` server-side (`force-dynamic`) behind `isInternalToolAuthorized()` (`NODE_ENV !== "production" || PSYPHER_ENABLE_INTERNAL_TOOLS === "true"`).
- Implemented authoritative experimental **Johnson (2014) IPIP-NEO-120** (`src/lib/psychology/modular/ipip-neo-120.ts`, verified 120 items: 5 domains × 24, 30 facets × 4, `65+` / `55-` keys, MIT wrapper around public-domain items from `Alheimsins/b5-johnson-120-ipip-neo-pi-r` / `osf.io/tbmh5`). Added `scoreIpipNeo120Facets` returning raw linear 0–100 scale values (explicitly non-normative, `null` when `<3/4` facet items answered). Production `scoring.ts` remains untouched.

## Wave 4A — Primary-Source Verification, 12,291-Token Lab & 30-Facet Report Intelligence (2026-12-20)
- **Primary-Source IPIP-NEO-120 Verification (`scripts/verify-ipip-neo-120-primary.mjs`):** Checked all **120 items** directly against Oregon Research Institute primary HTML (`https://ipip.ori.org/30FacetNEO-PI-RItems.htm`). Caught and fixed one real wording discrepancy (`neo_o6_2`: `"right and wrong"` → **`"right or wrong"`**), achieving **`120/120` exact text + facet + key match (`0` missing, `0` key mismatches)**. Full matrix saved to `docs/IPIP_NEO_120_TRACEABILITY_MATRIX.md`.
- **Independent 30-Facet Isolation Suite (`src/tests/ipip-neo-120-verification.ts`):** `7/7` passed — verifies every single facet maxed in isolation reaches `100%` and shifts only its parent domain (`58%`) with zero cross-facet leakage.
- **Scale-Origin Bug Caught in `interactions.ts`:** Wave 4A full-text numerical scanner (`/\b\d{1,3}(?:%|\/100(?!\d))/g`) caught the exact same `val > 5` bug previously fixed in `engine.ts` still hiding inside `src/lib/psychology/interactions.ts` (`opp_pair_54_b` rendered `Openness 75%` instead of `4%` inside `KEY INTERACTION`). Fixed using field-shape scale detection.
- **1,000-Profile Quality Lab Results (`docs/REPORT_QUALITY_LAB.md`):** **`12,291` numerical tokens audited**, `0` unrecognized, `0` mismatched, `0` missing evidence references, **`5/5` (`100%`) intentionally injected mutation defects caught** (which also caught a trailing `\b` regex blind spot in `quality-lab.ts`), and `100/100` EN/ES parity after fixing stray leading whitespace in `engine.ts`.
- **30-Facet Report Intelligence (`neo120-report.ts` & `experiments.ts`):** Added 24 EN/ES 6-field `StructuredExperiment` templates (`evidence`, `activity`, `timeCommitment`, `observableOutcome`, `reflectionQuestion`, `whenUnsuitable`). Synthetic **Person A (`warm-connector`)** and **Person B (`assertive-driver`)** share identical **`79%` Extraversion** yet diverge with **`0.4636` Jaccard distance** and **`5` distinct top-5 facets**.
- **Production Isolation:** Production `src/lib/psychology/scoring.ts` remains untouched; experimental `IPIP-50` / `IPIP-NEO-120` track stays gated behind `isModularExperimentalEnabled()`.

## Wave 4B — Balanced Facet Precision, Full EN/ES Localization & Quality Lab V2 (2026-12-20)
- **Balanced-Band Defect Fixed (`neo120-locales.ts`, `neo120-report.ts` `neo120-exp-2.0.0`):** Previously balanced scores (`36–64`) routed into `strengthHigh` / `blindSpotHigh`. All **30 facets** now have explicit, distinct **Low (`≤35`), Balanced (`36–64`), High (`≥65`), and Insufficient Information** interpretations, strengths, and blind spots in both **EN and ES**, explicitly documenting `35/65` as interpretive raw-scale conventions (not empirical norms).
- **Removed Unsupported Population Comparisons:** Removed `"earlier than peers"` and audited all 30 facets and 7 personas against population-relative / moral-superiority regexes (`0` hits).
- **Complete Spanish Dossier Localization:** Eliminated hardcoded `FACET_COPY_EN` lookup; localized all 30 facet names, interpretations, strengths, blind spots, domain summaries, executive synthesis, 8 interaction rules, communication/decision blocks, methodology disclosures, UI chrome, and 7 synthetic editorial personas. Kept separate localization statuses (`interfaceTranslated`, `reportContentTranslated`, `instrumentTranslated: experimental_unvalidated`, `nativeEditorialReview: pending`, `psychometricTranslationValidation: pending`).
- **Quality Lab V2 (`docs/NEO120_QUALITY_LAB.md`):** Audited **1,000 deterministic 120-item profiles** across 9 strata (`1,000` EN + `250` ES reports, **`31,577` numerical tokens scanned**, `0` unrecognized, `0` balanced misclassifications, `0` missing evidence, `0` unavailable-as-measured, `0` population claims, `0` EN leaks in ES, **`9/9` (`100%`) mutation defects caught**).
- **Precision & Localization Suite (`src/tests/neo120-precision-localization.ts`):** `5/5` passed covering all 30 facets across `0, 25, 35, 36, 40, 50, 60, 64, 65, 75, 100` + `null` in EN & ES.

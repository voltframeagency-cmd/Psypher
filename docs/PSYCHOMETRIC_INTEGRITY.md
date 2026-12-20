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

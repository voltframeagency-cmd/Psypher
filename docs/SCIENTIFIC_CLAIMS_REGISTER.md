# Psypher — Scientific & Marketing Claims Register

- **Updated:** 2026-12-19

| Claim ID | Location | Claim / Copy | Status | Notes |
|---|---|---|---|---|
| CLM-001 | `src/app/page.tsx` & `SocialProof.tsx` | `"Sarah K. ... saved my marriage"` testimonial | `VERIFIED_LOCAL` | **Removed in Wave 2**; replaced with transparent Evidence Before Purchase section |
| CLM-002 | `src/app/page.tsx` & `SocialProof.tsx` | `"James R. ... Dark Triad"` testimonial | `VERIFIED_LOCAL` | **Removed in Wave 2** |
| CLM-003 | `src/app/page.tsx` & `SocialProof.tsx` | Hardcoded `"12,847"` reports counter | `VERIFIED_LOCAL` | **Removed in Wave 2** (including GSAP ticker animation) |
| CLM-004 | `src/app/page.tsx` | `"neural firmware that dictates your every move"` | `VERIFIED_LOCAL` | **Replaced in Wave 2** with self-report/trait mapping wording |
| CLM-005 | `src/app/report/page.tsx` | `"Neural potential for high-stakes innovation"` | `VERIFIED_LOCAL` | **Replaced in Wave 2** with `"Preference for novelty, abstract inquiry..."` |
| CLM-006 | `src/lib/psychology/engine.ts` | `"not clinical or diagnostic norms"` disclaimer | `VERIFIED_LOCAL` | Retained across EN & ES; verified by 52-profile matrix |
| CLM-007 | `src/lib/psychology/scoring.ts` | `measurementProvenance` metadata | `VERIFIED_LOCAL` | Separates measured vs. derived vs. illustrative |
| CLM-008 | `src/lib/psychology/scoring.ts` | Schwartz Values derived from BFI + framing | `IMPLEMENTED` | Explicitly tagged `derived_heuristic` (no PVQ administered) |
| CLM-009 | `src/app/report/page.tsx` | Static `-8/-6/-10/-12/+15` Pressure Contrast | `IMPLEMENTED` | Rebranded & tagged `illustrative_contrast` |
| CLM-010 | `src/app/assessment/page.tsx` & `assessments/quick/page.tsx` | `"30-day satisfaction/money-back guarantee"` & `1200ms` AnalysisStep delays | `VERIFIED_LOCAL` | Updated to link to draft `/refunds` policy; delays tightened to `200ms` |

## Wave 3B — Marketing Claim Corrections (2026-12-20)
- Replaced `54 items · ~10 min · 7 frameworks` with `54 items · ~10 min · 3 core scales · 7 modules`.
- Replaced `Seven dimensions. One truth.` with `Seven dossier modules. Clear provenance.` + card badges (`DERIVED · FROM BIG FIVE`, `DERIVED HEURISTIC`, `OPTIONAL SCENARIOS`, `DERIVED · RESILIENCE`).
- Replaced `Seven established psychometric frameworks` with accurate 3-scale + derived/contrast distinction.
- Removed unsubstantiated `"40% faster than baseline"` and `"Zero sugarcoating"` marketing preview phrasing; replaced `#PZ-8274` hardcoded mismatch (`Conscientiousness 42%` described as `"High Conscientiousness"`) with live deterministic `MARKETING_SAMPLE_REPORT`.

# Psypher — Scientific & Marketing Claims Register

- **Updated:** 2026-12-19

| Claim ID | Location | Current Claim / Copy | Issue / Risk | Status | Action Required |
|---|---|---|---|---|---|
| CLM-001 | `src/app/page.tsx:1585` | `"I thought I was an introvert... saved my marriage."` (Sarah K.) | Unverified / fabricated testimonial | `BLOCKED` | Remove or replace with consented real beta feedback |
| CLM-002 | `src/app/page.tsx:1592` | `"The Dark Triad section made me uncomfortable..."` (James R.) | Unverified / fabricated testimonial | `BLOCKED` | Remove or replace with consented real beta feedback |
| CLM-003 | `src/app/page.tsx:1600` & `SocialProof.tsx` | Hardcoded `"12,847"` reports counter | Fabricated user count | `BLOCKED` | Remove or wire to verified DB count only once real |
| CLM-004 | `src/app/page.tsx:1425` | `"decodes the neural firmware that dictates your every move"` | Unsupported neurological & deterministic claim | `NOT_STARTED` | Soften to behavioral/self-report framing in Wave 2 |
| CLM-005 | `src/app/report/page.tsx:1800` | `"Neural potential for high-stakes innovation"` | Unsupported neurological phrasing | `NOT_STARTED` | Replace with `"Preference for novelty and abstract ideas"` |
| CLM-006 | `src/lib/psychology/engine.ts` | `"not clinical or diagnostic norms"` disclaimer | Accurate boundary framing | `VERIFIED_LOCAL` | Maintain across all report templates |
| CLM-007 | `src/lib/psychology/scoring.ts` | `measurementProvenance` metadata tags | Clearly separates measured vs derived vs illustrative | `VERIFIED_LOCAL` | Surface provenance badges visually in `report/page.tsx` (Wave 2) |
| CLM-008 | `src/lib/psychology/scoring.ts` | Schwartz Values derived from BFI + framing | Heuristic proxy, not directly administered PVQ | `IMPLEMENTED` | Ensure UI labels read `"Derived Value Orientation"` |
| CLM-009 | `src/app/report/page.tsx:942-952` | Static `-8/-6/-10/-12/+15` Pressure Contrast offsets | Illustrative only, not individualized stress measurement | `IMPLEMENTED` | Display clear conceptual-illustration notice in UI |
| CLM-010 | `src/app/assessment/page.tsx` | Animated analysis step timers (`1200ms` delays) | Must clarify progress reflects synthesis steps, not fake waiting | `NOT_STARTED` | Review/shorten delay in Wave 2 |

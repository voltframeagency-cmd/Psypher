# Psypher Wave 5D — Pre-Upgrade Narrative Engine Audit

- **Audit Target Commit:** `56a5c10dbf0463720c1de5ce89a5961a73117bb1` (`feat/wave2-prestige-hardening`)
- **Files Audited:**
  - `src/lib/psychology/modular/explorer-narratives.ts`
  - `src/lib/psychology/modular/neo120-report.ts`
  - `src/lib/psychology/modular/neo120-locales.ts`
  - `src/lib/psychology/modular/neo120-wave5-locales.ts`
  - `src/lib/psychology/experiments.ts`
- **Production Isolation:** Production 54-item `src/lib/psychology/scoring.ts` was NOT modified.

---

## 1. Summary of Defects Found

| # | Severity | Defect Category | Location | Concrete Evidence |
|---|---|---|---|---|
| **A-01** | **High** | Excessive reliance on broad domain bands (15 static seeds) | `explorer-narratives.ts` (`DOMAIN_SEEDS`) | Headline, eyebrow, reflection question, and connection context depended strictly on `DOMAIN_SEEDS[locale][domainId][band]`. Only **15** core headline/reflection combinations existed per language — Customer A (*Ambition without structure*, C=`58/100`) and Customer B (*Structure without urgency*, C=`58/100`) received **identical** headlines and reflection questions. |
| **A-02** | **High** | Shared boilerplate sentence templates | `explorer-narratives.ts` | All 5 domains recycled the identical template string: *"Your overall [domain] score (X/100) spans noticeably different habits: [highest] stands well above [lowest]. Reading all six facets avoids flattening that nuance."* High-value paid dossiers sounded templated rather than individually written. |
| **A-03** | **High** | Equal-score / tied-facet misstatement bug | `explorer-narratives.ts` & `neo120-locales.ts` (`formatDomainSummary`) | Sorting `[...facets].sort((a,b) => b.score - a.score)` and taking `[0]` / `[last]` unconditionally caused an all-`50/100` balanced domain (`spread === 0`) to claim *"Anxiety (50/100) leaning slightly higher than Vulnerability (50/100)"*, and `formatDomainSummary` emitted *"tight 0-point spread from X 50/100 to Y 50/100"* — manufacturing distinction where none exists. |
| **A-04** | **Medium** | Coarse within-domain coverage in `mixedTraitInteractions` | `neo120-report.ts` | Only **8** interaction rules existed total (mostly Extraversion splits + 5 cross-domain pairs). Zero dedicated rules detected Conscientiousness splits (*Ambition without structure*, *Structure without urgency*, *Cautious perfectionism*, *Duty-anchored*), Agreeableness splits (*Caring challenger*, *Guarded cooperator*), Openness splits (*Analytical theorist* vs *Aesthetic imaginative*), or Neuroticism splits (*Anticipatory sentinel*, *Friction reactive*). |
| **A-05** | **Medium** | Generic 3-band `hiddenCosts` cards | `neo120-report.ts` & `neo120-wave5-locales.ts` | Layer 04 Hidden Costs cards read solely from `DOMAIN_HIDDEN_COSTS[locale][domainId][band]` (`15` static entries), ignoring within-domain divergence. Two divergent `58/100` Conscientiousness profiles saw the exact same Strength / Overextended / Watch-For card. |
| **A-06** | **Medium** | Missing Layer 05 Contextual Expression synthesis | `neo120-report.ts` | While communication bullets and decision bullets existed as 3 short one-liners, there was no cohesive contextual synthesis across **Work**, **Relationships**, and **Decisions** tying exact facet combinations to advantages, costs, reflection prompts, and measurement limitations. |
| **A-07** | **Medium** | Disconnected recommendation selection & missing rationale | `neo120-report.ts` & `experiments.ts` | Playbook selection checked coarse single-facet cutoffs (`c6 >= 70`, `c4 >= 75`) and otherwise fell back to generic `exp_decision_rationale_doc` / `exp_values_alignment_check`. It had no pattern-specific triggers for *Ambition without structure*, *Structure without urgency*, *Caring challenger*, or flat balanced profiles, and emitted no human-readable `selectionRationale` tying the experiment back to the measured split. |
| **A-08** | **Low** | Missing structured everyday manifestation / cost / advantage fields in Explorer drawer | `explorer-narratives.ts` | `ExplorerDimensionNarrative` lacked discrete `everydayManifestation`, `whenAdvantageous`, `whenCostly`, `patternId`, and `spreadClass` fields, preventing both UI progressive disclosure and automated differentiation testing. |

---

## 2. Positive Baseline Qualities Preserved
- Honest raw linear `0–100` non-normative framing throughout (zero trait `%` claims, zero population percentiles).
- Zero fabricated Attachment / Schwartz Values scores inside `neo120-report.ts`.
- Complete `EvidenceReference` attachment on domains, facets, interactions, and experiments.
- Zero clinical/diagnostic or accusatory phrasing across 1,000 audited profiles in Quality Lab V2.
- Full bilingual EN/ES architecture with zero English leaks in Spanish checks.

---

## 3. Resolution Plan (Wave 5D)
Every defect above (`A-01` through `A-08`) is resolved inside the new modular engine `src/lib/psychology/modular/deep-interpretation.ts` + `src/lib/psychology/modular/deep-interpretation-locales.ts`, wired into `explorer-narratives.ts`, `neo120-report.ts`, `experiments.ts`, `FiveDimensionExplorer.tsx`, and `Neo120DossierClient.tsx`, and verified by matched-pair tests in `src/tests/wave5d-deep-personalization.ts` plus Quality Lab V3 across 1,000 synthetic profiles.

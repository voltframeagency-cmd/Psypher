# Psypher Wave 5D — Six-Layer Interpretation Architecture

- **Engine:** Experimental `neo120-exp-3.0.0` (`src/lib/psychology/modular/deep-interpretation.ts`, `deep-interpretation-locales.ts`, `explorer-narratives.ts`, `neo120-report.ts`)
- **Isolated From:** Production 54-item `src/lib/psychology/scoring.ts`
- **Core Standard:** Every customer-facing insight is **evidence-traceable**, **falsifiable**, **hypothesis-framed**, **context-bounded**, and **free of clinical/diagnostic claims or invented biographical facts**.

---

## 1. The Six Interpretation Layers

| Layer | Name | Primary Module / Output | Customer Value |
|---|---|---|---|
| **01** | **Domain** | `domainAnalyses` (5 Big Five domains) | High-level orientation on a transparent `0–100` raw linear scale with explicit scope limitations and consistency check. |
| **02** | **Facet** | `facetAnalyses` (all 30 IPIP-NEO-120 facets) | Individual facet-level score, raw mean, 3-band classification (`Low` / `Balanced` / `High` / `Insufficient`), strength, and blind spot. |
| **03** | **Within-Domain Interactions** | `classifyWithinDomainPattern` → `withinDomainPatterns` & `ExplorerDimensionNarrative` | Identifies **distinct multi-facet patterns inside each domain** (30+ specialized EN/ES patterns across all 5 domains + uniform/flat/mild fallbacks), eliminating identical headlines for profiles sharing the same domain average. |
| **04** | **Cross-Domain Interactions** | `buildCrossDomainInteractions` → `mixedTraitInteractions` (15+ rules) | Explains how interacting dispositions across domains reinforce, soften, or create productive tension (e.g., `O5 × C6`, `E3 × A4`, `A3/A6 × A4`, `N1 × C1`, `O1 × C2`, `C4 × C2`). |
| **05** | **Contextual Expression** | `buildContextualExpression` → `contextualExpression.{work, relationships, decisions}` | Synthesizes measured facet clusters into plausible real-life expressions across Work, Relationships, and Decisions — each carrying advantages, costs, reflection prompt, limitation, and exact evidence references. |
| **06** | **Behavioral Recommendations** | `developmentPlaybook` (Milkman 9-field experiments + `selectionRationale`) | Actionable, testable 7-day experiments matched directly to classified within-domain and cross-domain obstacles, with trigger cue, fresh-start anchor, observable outcome, reflection prompt, and when-unsuitable conditions. |

---

## 2. Numeric Thresholds & Scientific Rationale

All thresholds operate on **linear `0–100` raw self-report item means** (from `1–5` Likert ratings via `(mean - 1) * 25`). They are **transparent interpretive conventions — NOT empirical population percentiles or clinical cutoffs**.

| Threshold | Value | Rationale |
|---|---|---|
| **Low band** | `<= 35` | Lower third of the `1–5` raw response continuum (approx. mean `<= 2.40`). Indicates consistent endorsement of lower-pole items. |
| **Balanced band** | `36–64` | Central band around the scale midpoint (`3.00` = `50/100`). Insufficient signal on its own to assert extreme disposition; prioritizes facet-level and contextual questions. |
| **High band** | `>= 65` | Upper third of the `1–5` raw response continuum (approx. mean `>= 3.60`). Indicates consistent endorsement of upper-pole items. |
| **Flat / Uniform spread** | `spread < 10` | Differences smaller than 10 linear points (`< 0.40` Likert units across 4-item facets) fall within ordinary self-report rounding and response variability. Psypher **forbids** declaring one facet "higher than" another in this range and explicitly notes uniform consistency or ties. |
| **Mild nuance spread** | `10 <= spread < 25` | Noticeable but modest internal tilt. Reported with restrained language and explicit tie-set listing (never exaggerating contrast). |
| **Meaningful divergence** | `spread >= 25` | At least a full Likert-scale point (`>= 1.00`) separating a respondent's highest and lowest facet inside one domain. Averaging alone obscures meaningful nuance, activating specialized within-domain pattern rules. |
| **Pattern split delta** | `>= 20–30` pts | Used only when contrasting theoretically paired facet clusters (e.g., `C4 - C2 >= 30` for *Ambition without structure* vs *Structure without urgency*; `(E1+E2)/2 - (E3+E4)/2 >= 20` for *Warm connector* vs *Assertive driver*). |
| **Insufficient data** | `< 3/4` items per facet or `< 80%` per domain | Never filled in, never defaulted to `50/100`. Propagates honestly as `insufficient_information`. |

---

## 3. Tie-Safe Extreme Handling
Every domain passes through `analyzeDomainFacetSpread`:
- Collects **all** facets tied at `maxScore` (`highestTied[]`) and `minScore` (`lowestTied[]`).
- When `spread === 0`, `spreadClass` is `"flat"` and narrative prose describes an evenly matched profile — never comparing a facet against an equal-scoring peer.
- When multiple facets share the peak or trough (`highestTied.length > 1` or `lowestTied.length > 1`), labels list tied facets cleanly rather than silently picking whichever code appeared first in array order.

---

## 4. Seven-Element Quality Standard per Major Insight
Every classified within-domain pattern and Layer 05 context card communicates:
1. **What the response pattern suggests** (hypothesis-framed, tentative)
2. **Why it appears in this report** (exact facet codes & measured `/100` scores)
3. **Everyday manifestation** (plausible, non-biographical behavioral illustration)
4. **When it may be advantageous** (Nettle payoff)
5. **When it may be costly** (Nettle overextension / mismatch cost)
6. **Reflection or practical experiment** (Finn open question / Milkman 9-field test)
7. **Relevant limitations** (raw non-normative self-report scope, situational variance)

---

## 5. Priority Rules for Avoiding Contradictions
- Pattern classifiers are evaluated in deterministic priority order per domain (specific multi-facet splits first → combined patterns → uniform high/low → flat/mild balanced fallback).
- Cross-domain interactions inspect mutually consistent trait directions (e.g., `c_ambition_without_structure` and `c_structure_without_urgency` are mutually exclusive by sign of `C4 - C2`).
- Every insight carries `evidence: EvidenceReference[]` bound directly to the computed snapshot scores.

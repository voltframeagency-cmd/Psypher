---
name: psychometric-interpretation
description: Scientific and ethical rules for interpreting personality assessment data in Psypher reports. Grounded in Five-Factor Theory (McCrae & Costa), evolutionary trait trade-offs (Nettle), and strict non-normative measurement transparency. Use when writing, auditing, or refactoring scoring logic, domain/facet narratives, mixed-trait interactions, or quality-lab checks.
---

# Psychometric Interpretation Skill

Original operational standards synthesized for Psypher from trait-psychology theory, Five-Factor Theory, and evolutionary trade-off frameworks. Zero verbatim reproduction of copyrighted manuals or proprietary interpretive text.

## 1. Separate Basic Tendencies from Characteristic Adaptations
- Treat trait scores (Big Five domains and 30 facets) as **enduring broad tendencies** observed through self-report, NOT rigid destiny, morality, or clinical labels.
- Describe observable behavior as **characteristic adaptations**—patterns that interact with context, role demands, skills, culture, and current load.
- Never conflate a single high or low score with competence, intelligence, mental health, or character worth.

## 2. Evolutionary Trade-Off Framing (No "Good" or "Bad" Poles)
Every position along a Big Five dimension carries context-dependent payoffs **and** predictable costs:
- **Openness:** Breadth of pattern-recognition, curiosity, and creative recombination vs. scatter, novelty drift, or low appetite for routine maintenance.
- **Conscientiousness:** Reliability, systematic closure, and disciplined execution vs. rigidity, overcommitment, or slow pivoting under ambiguity.
- **Extraversion:** Momentum, social catalysis, and energetic drive vs. over-extension, thin attention, or crowding out quieter voices.
- **Agreeableness:** Trust, rapport, and collaborative durability vs. delayed hard boundaries, hidden resentment, or under-signaling dissent.
- **Neuroticism (Emotional Sensitivity):** Early risk detection, emotional attunement, and conscientious scanning vs. elevated rumination, threat-inflation, or fatigue under scrutiny.

Always pair **Strength** (where this position pays off) with **When Overextended** (where the same tendency becomes costly under stretch).

## 3. Facet-Level Specificity Over Broad Domain Stereotypes
- Always inspect within-domain **facet spread** (highest minus lowest facet inside a domain).
- Two profiles with identical broad domain averages (e.g., both Extraversion `79%`) can represent sharply different interpersonal styles (e.g., high Friendliness/Gregariousness vs. high Assertiveness/Activity Level).
- Flag within-domain divergence when spread ≥ 25 points and explain the specific facets driving it.
- Give the **Balanced (`36–64`)** band its own nuanced interpretation, strength, and trade-off—never reuse High-band or Low-band copy for mid-range scores.

## 4. Non-Normative Scale & Provenance Discipline
- Psypher's linear `0–100` transform of `1–5` Likert self-report item means is **non-normative**.
- **Forbidden phrases:** `"higher than average"`, `"more than most"`, `"earlier than peers"`, `"relative to peers"`, `"top X%"`, `"percentile"`, `"diagnosis"`, `"disorder"`, `"clinical"`, `"broken"`, `"fatal flaw"`, `"narcissist"`, `"psychopath"`.
- Thresholds (`Low ≤ 35`, `Balanced 36–64`, `High ≥ 65`) must be explicitly disclosed as **interpretive raw-scale conventions**, never population norms or clinical cutoffs.
- Tag every finding with one explicit provenance class:
  - `directly_assessed` — computed directly from answered items on that instrument
  - `derived_interpretation` — rule-based synthesis of directly assessed scores
  - `illustrative_model` — synthetic or conceptual example (clearly labeled)
  - `insufficient_information` — missing/invalid responses (NEVER fill defaults like `50`, `78`, or `"INTJ"`)

## 5. Numeric Traceability
- Every percentage cited in narrative prose must match the exact computed score in the snapshot (`0` rounding drift, `0` hardcoded example numbers).
- Keep synthetic demonstration profiles strictly isolated and clearly labeled as editorial examples.

## 6. Modular Instrument Integrity
- Never fabricate scores for unadministered modules (e.g., dedicated Adult Attachment, Schwartz Basic Values, or Dark Triad).
- In modular chapters, clearly distinguish directly assessed NEO-120 behavioral evidence from optional dedicated modules pending administration.

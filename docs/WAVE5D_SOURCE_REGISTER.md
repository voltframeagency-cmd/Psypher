# Psypher Wave 5D — Source Literature Register

- **Status:** Verified against local source PDFs (`C:\Users\mahdi\OneDrive\Documents\Psypher Source material\assesment report\`)
- **Copyright & IP Hygiene:** Every principle below is an **original operational synthesis**. Zero verbatim book passages, proprietary test items, or copyrighted NEO-PI-3 interpretive sentences are copied into Psypher source code, prompts, or customer-facing dossiers.
- **Evidence Strength Legend:**
  - `empirical_psychometric` — Peer-reviewed longitudinal, factor-analytic, or cross-cultural psychometric literature summarized in academic monographs.
  - `behavioral_rct` — Field experiments and randomized controlled trials in behavioral economics / habit science.
  - `applied_clinical_practice` — Structured assessment-writing and collaborative therapeutic feedback frameworks grounded in professional practice.
  - `evolutionary_synthesis` — Theoretical trade-off model synthesizing empirical personality-correlate research.

---

## 1. Source Inventory & Verified Chapter/Page References

| Code | Work | Local File Verified | Key Chapters & PDF Pages Used |
|---|---|---|---|
| **SCH** | W. Joel Schneider (2nd ed.), *Essentials of Assessment Report Writing* | `Essentials of Assessment Report Writing (Essentials of Psychological Assessment) by W. Joel Schneider.pdf` (488p) | Ch. 1 Intro & Overview (pp. 17–26) · Ch. 2 Make Your Reports Classy & Gorgeous (pp. 27–45) · Ch. 3 Writing with Clarity, Style & Purpose (pp. 46–88) · Ch. 6 Communicating Test Results (pp. 144–172) · Ch. 8 Personality Assessment (pp. 182–212) · Ch. 9 Recommendations (pp. 213–245) |
| **MCC** | Robert R. McCrae & Paul T. Costa, Jr. (2nd ed.), *Personality in Adulthood: A Five-Factor Theory Perspective* | `Personality in Adulthood A Five-Factor Theory Perspective by Robert R. McCrae.pdf` (281p) | Ch. 2 A Trait Approach to Personality (pp. 20–36) · Ch. 3 Measuring Personality — N/E/O facets (pp. 47–49), A/C facets (pp. 50–51) · Ch. 10 A Five-Factor Theory of Personality (pp. 184–205) · Ch. 11 Influences on the Life Course (pp. 206–236) |
| **NET** | Daniel Nettle (2007), *Personality: What Makes You the Way You Are* | `Personality What Makes You the Way You Are by Daniel Nettle.pdf` (264p) | Ch. 2 The Beak of the Finch (pp. 54–78) · Ch. 3 Wanderers / Extraversion (pp. 79–103) · Ch. 4 Worriers / Neuroticism (pp. 104–130) · Ch. 5 Controllers / Conscientiousness (pp. 131–154) · Ch. 6 Empathizers / Agreeableness (pp. 155–182) · Ch. 7 Poets / Openness (pp. 183–209) · Ch. 9 Singing with Your Own Voice (pp. 234–248) |
| **FIN** | Stephen E. Finn (2007), *In Our Clients' Shoes* | `In Our Clients' Shoes (Counseling and Psychotherapy) by Stephen E. Finn.pdf` (378p) | Ch. 1 What Is Therapeutic Assessment? (pp. 25–41) · Ch. 4 How Therapeutic Assessment Became Humanistic (pp. 61–71) · Ch. 7 Integrating Assessment Feedback (pp. 97–120) · Ch. 18 Compassion and Firmness (pp. 326–333) |
| **MLK** | Katy Milkman (2021), *How to Change* | `How to change the science of getting from where you are to where you want to be by Katy Milkman & Angela Duckworth.pdf` (275p) | Intro & Ch. 1 Getting Started (pp. 14–42) · Ch. 2 Impulsivity (pp. 43–61) · Ch. 3 Procrastination (pp. 62–83) · Ch. 4 Forgetfulness (pp. 84–107) · Ch. 5 Laziness / Friction (pp. 108–128) · Ch. 6 Confidence (pp. 129–150) · Ch. 7 Conformity (pp. 151–171) · Ch. 8 Changing for Good (pp. 172–177) |

*(Note: Printed book page numbers in McCrae & Costa and Nettle trail PDF page numbers by ~1–21 front-matter pages; exact PDF page numbers above are taken directly from `fitz` TOC/contents extraction.)*

---

## 2. Operational Principle Register

| Principle ID | Source (Book, Chapter, PDF Pages) | Evidence Strength | Psypher Layer(s) | Original Implementation Rationale |
|---|---|---|---|---|
| **P-01 Thematic synthesis before raw tables** | SCH Ch. 1 (pp. 17–26), Ch. 6 (pp. 144–172), Ch. 8 (pp. 182–212) | `applied_clinical_practice` | 01, 02, 05 | Open every dimension with an integrated hypothesis about what the score pattern suggests in everyday life, placing raw facet bars and technical evidence inside the expandable drawer so numbers illuminate rather than overwhelm prose. |
| **P-02 Restraint & typography clarity** | SCH Ch. 2 (pp. 27–45), Ch. 3 (pp. 46–88) | `applied_clinical_practice` | 01–06 (UI) | Cap headings at 3 levels, keep body measures concise (`45–75` chars), use proper dashes (`–`, `—`), eliminate robotic hedging chains, and avoid repeating the same sentence stem across domains. |
| **P-03 Uncertainty & non-normative honesty** | SCH Ch. 6 (pp. 144–172); MCC Ch. 3 (pp. 37–57) | `empirical_psychometric` | 01, 02, Evidence Drawer | Raw linear `0–100` self-report means are never labeled percentiles or clinical cutoffs. Every narrative block surfaces its scope limitation and never invents missing responses. |
| **P-04 Facet-level differentiation over broad labels** | MCC Ch. 3 (pp. 47–51) | `empirical_psychometric` | 02, 03 | Two individuals sharing an identical broad domain mean (e.g., Conscientiousness `58/100` or Extraversion `79/100`) can exhibit sharply divergent facet profiles. Within-domain patterns classify those concrete splits directly from facet scores. |
| **P-05 Basic tendencies vs. characteristic adaptations** | MCC Ch. 10 (pp. 184–205), Ch. 11 (pp. 206–236) | `empirical_psychometric` | 03, 04, 05 | Traits describe broad tendencies in self-report, whereas habits in work, relationships, and decisions are context-shaped adaptations. Psypher frames manifestations hypothetically (*"may"*, *"often"*, *"in settings where..."*) rather than declaring fixed destiny or invented biography. |
| **P-06 Flat / balanced profile humility** | MCC Ch. 2 (pp. 20–36), Ch. 3 (pp. 37–57) | `empirical_psychometric` | 01, 02, 03 | When all six facets fall close together (`spread < 10`), numerical ordering is treated as indistinguishable noise. Psypher refuses to manufacture contrast or call tied `50/100` facets *"higher"* than one another. |
| **P-07 Integrated cross-domain personality framing** | SCH Ch. 8 (pp. 182–212); MCC Ch. 10 (pp. 184–205) | `applied_clinical_practice` / `empirical_psychometric` | 04, 05 | Pair traits across domains (`O5 × C6`, `C4 × C2`, `E3 × A4`, `A3/A6 × A4`, `N1 × C1`, `O1 × C2`) because behavior emerges from interacting dispositions rather than isolated trait silos. |
| **P-08 Evolutionary trait trade-offs** | NET Ch. 2 (pp. 54–78), Ch. 3–7 (pp. 79–209), Ch. 9 (pp. 234–248) | `evolutionary_synthesis` | 03, 04, 05 | Every high, balanced, or low tendency carries context-dependent **advantages** and **costs**. Remove value judgments ("good"/"bad" poles); show where a strength becomes costly when overextended or mismatched to environment. |
| **P-09 Collaborative feedback scaffolding** | FIN Ch. 1 (pp. 25–41), Ch. 4 (pp. 61–71), Ch. 7 (pp. 97–120), Ch. 18 (pp. 326–333) | `applied_clinical_practice` | 01–06 | Sequence insight from **Level 1** self-verifying observations → **Level 2** curious reframes / tensions → **open reflection questions**, maintaining compassion and firmness with zero shaming or diagnostic wording. |
| **P-10 Obstacle-matched recommendations** | MLK Intro & Ch. 1–8 (pp. 14–177) | `behavioral_rct` | 06 | Match each seven-day experiment to a specific measured obstacle (Fresh Start / Inertia, Impulsivity, Over-Refining / Procrastination, Forgetfulness / Cue Drift, Friction / Routine Admin, Scrutiny Hesitation, Over-Accommodation, Unexamined Norms) with an explicit `triggerCue`, `freshStartAnchor`, `whenUnsuitable`, and measured `selectionRationale`. |
| **P-11 Individualized, testable actionability** | SCH Ch. 9 (pp. 213–245); MLK Ch. 8 (pp. 172–177) | `applied_clinical_practice` / `behavioral_rct` | 06 | Recommendations must specify concrete action, realistic time window, observable outcome, reflection prompt, and exclusion conditions — never vague advice like *"work on your discipline"*. |

---

## 3. Explicit Non-Claims & Boundaries
1. Psypher is **not** a clinical, diagnostic, medical, or selection instrument.
2. Self-report IPIP-NEO-120 responses reflect the respondent's perceived tendencies at completion time, not objective third-party observation or permanent identity.
3. No empirical population percentiles are claimed; `Low ≤ 35`, `Balanced 36–64`, `High ≥ 65`, and `spread` thresholds are transparent raw-scale interpretive conventions (documented in `docs/WAVE5D_INTERPRETATION_ARCHITECTURE.md`).
4. Separate psychometric constructs (Adult Attachment, Basic Human Values) are never fabricated from Big Five responses.

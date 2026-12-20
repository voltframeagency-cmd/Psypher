# Psypher Wave 5 — Report Intelligence & Personalized Dossier Specification

- **Status:** Implemented (Experimental `neo120-exp-3.0.0` — isolated from production 54-item `scoring.ts`)
- **Branch:** `feat/wave2-prestige-hardening`
- **IP & Copyright Hygiene:** All rules, frameworks, narratives, and skills are **original operational syntheses**. Zero verbatim book passages, proprietary test items, or copyrighted NEO-PI-3 interpretive sentences are copied or stored.

## 1. Reference Literature → 4 Reusable Antigravity Skills

| Local Source Book | Key Concepts Distilled | Workspace Skill (`/.agents/skills/`) |
|---|---|---|
| W. Joel Schneider — *Essentials of Assessment Report Writing* | 3-level heading ceiling, `45–75` char measure, proper dashes (`–`, `—`, `−`), thematic synthesis before raw tables, separating content from style | [`premium-report-architecture`](../.agents/skills/premium-report-architecture/SKILL.md) |
| Robert R. McCrae & Paul T. Costa — *Personality in Adulthood* | Separating **Basic Tendencies** from **Characteristic Adaptations**, 30-facet nuance over broad domain labels, self-report scope and reliability honesty | [`psychometric-interpretation`](../.agents/skills/psychometric-interpretation/SKILL.md) |
| Daniel Nettle — *Personality: What Makes You the Way You Are* | Evolutionary trait trade-offs — every Big Five position has context-dependent **payoffs** and **costs**; zero universally "good" or "bad" poles | [`psychometric-interpretation`](../.agents/skills/psychometric-interpretation/SKILL.md) |
| Stephen E. Finn — *In Our Clients' Shoes* | Collaborative Therapeutic Assessment scaffolding: **Level 1** self-verifying anchors → **Level 2** reframe/tension → **Open Questions** (`"Notice whether..."`, zero shaming language) | [`premium-report-architecture`](../.agents/skills/premium-report-architecture/SKILL.md) |
| Katy Milkman — *How to Change* | Matching interventions to exact obstacles (Inertia / Fresh Start, Procrastination, Impulsivity, Forgetfulness / Cue Drift, Friction, Scrutiny, Over-Accommodation) | [`personalized-behavioral-recommendations`](../.agents/skills/personalized-behavioral-recommendations/SKILL.md) |
| Psypher measurement governance | Full `0–100` linear raw axes, within-domain facet dispersion dot-plots, `35/65` interpretive guides, Obsidian/Stockholm parity, print clarity | [`scientific-data-visualization`](../.agents/skills/scientific-data-visualization/SKILL.md) |

## 2. Five Presentation Layers & Nine-Chapter Paid Dossier Blueprint

| Layer | Chapter(s) | Reader Outcome | Provenance |
|---|---|---|---|
| **01 — The Reveal** | **01** Executive Portrait | Commissioned sculpture cover, editorial title, Report ID, material composition, opening observation, privacy-safe share cover | `directly_assessed` (cover curated from measured scores) |
| **02 — Executive Overview** | **02** Personality Architecture | 60-second clarity: dominant signal, primary tension, high/balanced/low facet counts, 5-domain dispersion dot-plots (`0–100` with `35/65` guides) | `directly_assessed` |
| **03 — The Deep Dive** | **03** Internal Contradictions | Expandable 30-facet editorial cards (`Low ≤ 35`, `Balanced 36–64`, `High ≥ 65`, `Insufficient Info`), raw-mean evidence toggle, mixed-trait contradictions | `directly_assessed` / `derived_interpretation` |
| **04 — The Hidden Costs** | **04** The Cost of Your Strengths · **05** Blind Spots | Interactive 3-state card (**Strength** \| **When Overextended** \| **What to Watch For**) swapping paired curated sculptures + Finn Level 1 / Level 2 reflections | `derived_interpretation` (bound to exact domain/facet scores) |
| **05 — Personal Operating Manual** | **06** Under Pressure · **07** Relationships & Conflict · **08** Motivational Architecture · **09** Personal Development Plan | Pressure & recovery reflections, honest modular disclosures for separate Attachment/Values modules (zero fabricated scores), 9-field Milkman operating manual experiments, methodology appendix | Ch. 06/09 `directly_assessed` · Ch. 07/08 `modular_preview` |

## 3. Pre-Generated Curated Personalized Sculpture Pilot (15 WebP Assets)

Zero per-customer image-API cost, zero generation latency, zero exposure of user psychological data to external services. Assets live under `public/assets/sculptures/` (optimized WebP, raw masters stored outside Git in `assets-masters/sculptures/`):

- **5 Big Five Dimension Sculptures (`dimensions/` — 5/5 bespoke NB3):** Openness (Optical Crystal), Conscientiousness (Brushed Titanium), Extraversion (Polished Aluminium), Agreeableness (Warm Ceramic), Neuroticism (Smoked Glass).
- **5 Paired Overextension Sculptures (`overextension/` — 3/5 bespoke NB3 + 2/5 interim tension-graded):** Openness, Conscientiousness, and Extraversion are bespoke Wave 5 Nano Banana 3 renders. Agreeableness and Neuroticism use curated tension-graded variants derived from the bespoke base sculptures (`derived_tension_grade_pending_nb3_regen`) pending a 1:1 drop-in regeneration after the 5-hour image quota resets.
- **5 Chapter Divider Plates (`chapters/` — 3/5 bespoke NB3 + 2/5 prestige NB3 reuse):** Architecture (also used as balanced-profile cover signature), Contradictions, and Pressure are bespoke Wave 5 Nano Banana 3 renders. Relationships and Development temporarily reuse verified existing Psypher prestige Nano Banana 3 assets (`curated_prestige_nb3_reuse_pending_bespoke`).

Total optimized library weight: **~325 KB across all 15 WebP files** (`10.1–48.1 KB` each).

Selection is 100% deterministic in `src/lib/psychology/modular/sculpture-selector.ts`: dominant assessed domain chooses the cover sculpture with deterministic tie-breaking, and profiles with all 5 domains seated tightly inside `42–58%` receive the balanced exploded-architecture composite plate.

## 4. Quality Lab V2 Expansion (Wave 5 Gate)

Across 1,000 deterministic 120-item synthetic profiles (`1,000` EN + `250` ES reports), Wave 5 validates:
- Numeric token fidelity across all new Wave 5 narrative surfaces (`commissionedCover`, `executiveSnapshot`, `hiddenCosts`, `finnReflections`, `pressureProfile`, `modularChapters`, `developmentPlaybook`).
- Zero accusatory/shaming/clinical phrasing (`fatal flaw`, `broken`, `disorder`, `diagnosis`, `toxic`, `defective`, `sabotaging your life`).
- Zero population-relative phrasing on non-normative raw scores.
- Zero English leaks inside Spanish output.
- Complete 9-field Milkman experiment schema (`obstacleMatched`, `triggerCue`, `freshStartAnchor`, `activity`, `timeCommitment`, `observableOutcome`, `reflectionQuestion`, `whenUnsuitable`, `evidence`).
- Injection mutation suite detecting accusatory language and invalid sculpture asset references.

## 5. Production Scope Boundary
- Wave 5 upgrades the experimental **`/report/deep-preview`** showcase (`neo120-exp-3.0.0`).
- Production 54-item `/report` and `scoring.ts` remain isolated until formal scientific review & modular licensing approval.
- Live Stripe payments remain disabled (`sk_live_` blocked). Commercial pricing remains undecided.
- Mobile hero Server Component LCP split is deferred to Wave 5B.

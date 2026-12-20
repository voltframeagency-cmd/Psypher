# Psypher — Organic Product Validation & Usability Testing Kit

- **Updated:** 2026-12-20 (Wave 4A)
- **Research Principle:** Grounded in *The Mom Test* — discuss past behavior, actual money already spent, and observable reactions to concrete synthetic reports. Never ask leading hypotheticals (*"Would you pay $29 for this?"*).
- **Status:** `READY_FOR_FOUNDER_EXECUTION` (zero external participants contacted; zero fabricated findings).

---

## 1. Controlled Demo Assets (No Real Customer Data)
- **Landing & Sample Card:** `/` (`SAMPLE #PZ-8274`)
- **54-Item Sample Dossier:** `/report?demo=true`
- **30-Facet Experimental Deep Dossier:** `/report/deep-preview` (Person A vs Person B identical `79%` Extraversion showcase)

---

## 2. Five-Task Usability Test Protocol (25–30 min, 1-on-1)
1. **First-Impression Comprehension (`/`):** *"Before clicking anything, tell me what you think this product produces and how long it takes."*
2. **Sample Dossier Credibility (`/report?demo=true`):** *"Open the sample report. Point to one section you trust and one section that feels vague or questionable."*
3. **Provenance Understanding:** *"Click a provenance badge. In your own words, what is the difference between 'Directly assessed' and 'Derived interpretation'?"*
4. **30-Facet Differentiation (`/report/deep-preview`):** *"Switch between Person A and Person B. What, if anything, feels genuinely different?"*
5. **Actionability Check:** *"Read one 6-field behavioral experiment. Could you realistically do this next week? What would stop you?"*

---

## 3. Non-Leading Interview Script (Past Behavior Focus)
- *"When was the last time you took a personality test, coaching assessment, or self-reflection tool? What triggered it?"*
- *"Did you pay for the full result? If yes, how much, and what did you actually do with it afterward?"*
- *"Have you ever shared or referenced a result in a conversation, relationship, or work review? What happened?"*
- *"What made you close or distrust an assessment before finishing it?"*
- *"If someone gave you a 16-minute (120-item) version vs a 7-minute (50-item) version, how would you decide which to start?"*

---

## 4. Non-Leading Willingness-to-Pay Exploration
- Ask about **past purchases** in adjacent categories (books, assessments, coaching, apps), then observe unprompted comparisons when showing the unpriced dossier value.
- Do **not** lead with anchor promises or claim discounts before final pricing is selected.

---

## 5. Privacy-Preserving Funnel Event Specification (Zero PII / Zero Raw Scores)

| Event Name | Allowed Properties | Explicitly Forbidden |
|---|---|---|
| `landing_view` | `locale`, `viewport_bucket`, `pricing_profile_id` | IP, user agent fingerprinting |
| `sample_dossier_open` | `source_section` (`hero`/`sec4`/`sec5`), `locale` | — |
| `assessment_started` | `journey_id` (`54`/`ipip50`/`neo120`) | email, name |
| `assessment_progress` | `milestone_pct` (`25`/`50`/`75`/`100`) | raw item answers |
| `preview_viewed` | `completion_bucket`, `has_optional_scenarios` | raw trait scores |
| `checkout_initiated` | `product_tier`, `pricing_profile_id` | email, payment details |
| `report_recovered` | `method` (`magic_link`) | token, email hash |

---

## 6. Feedback Categorization Taxonomy & Satisfaction Metrics
- Tags: `clarity_provenance`, `depth_personalization`, `fatigue_length`, `visual_trust`, `scientific_skepticism`, `pricing_value`, `bug_ux`.
- Core quantitative checks (tracked only after real sessions run): task completion rate, unprompted recall of non-diagnostic/provenance framing, 1–5 specificity rating, and 7-day follow-up *"Did you actually try one experiment?"* binary check.

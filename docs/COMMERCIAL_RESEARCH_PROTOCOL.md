# Psypher — Commercial Intelligence & Usability Research Protocol

- **Updated:** 2026-12-20 (Wave 3D)
- **Pricing Status:** **UNDECIDED** (live payments strictly disabled; no final price selected).
- **Evidence Policy:** Zero fabricated testimonials, customer counts, endorsements, or conversion claims.

## 1. Candidate Pricing Structures Under Evaluation

| Tier | Model C (3-Tier Ladder) | Model D (Simplified 2-Paid) | Strategic Trade-Off |
|---|---:|---:|---|
| Free Preview | Free | Free | Acquisition + trust demonstration |
| Basic Report | `$19` | — | Lower friction entry, risks cannibalizing Deep |
| Personal Dossier (Deep) | `$29` | `$29` | Core flagship one-time SKU |
| Compatibility (2 Profiles) | `$49` | `$39` | At `$39`, discount vs 2× Deep = `32.8%`; `$49` = `15.5%` |

## 2. Free Preview Usefulness & Differentiation Rubric

Before asking for payment, every organic tester should be able to confirm:
1. **Specificity:** At least 2 findings directly cite their actual trait percentages or choices.
2. **Credibility:** Clear distinction between *Directly assessed*, *Derived interpretation*, and *Illustrative model*.
3. **Actionability:** At least 1 concrete 7-day behavioral experiment feels genuinely relevant to try.
4. **Transparency:** Explicit non-clinical, non-diagnostic disclaimer + clear one-time pricing (no subscription traps).

## 3. Customer Usability & Willingness-to-Pay Protocol (Pre-Paid Acquisition)

**Target sample:** 12–18 organic participants (friends-of-friends, founder network, r/personality/psychology opt-ins — not friends who flatter).

**Moderated 25-minute session:**
1. **0–3 min:** Land on `/` — ask what Psypher sells and whether they trust it.
2. **3–12 min:** Complete `/assessment` — note completion friction, confusing items, drop-off urges, and mobile ergonomics.
3. **12–18 min:** Review free preview & `/report?demo=true` — ask *"What made you think 'how did they know that?' vs 'this feels generic'?"*
4. **18–22 min:** Van Westendorp pricing probes (too cheap / bargain / getting expensive / too expensive) without anchoring on `$29`.
5. **22–25 min:** Refund/support expectations — *"What would make you request a refund?"*

## 4. Key Conversion Friction & Refund-Risk Checklist

- **Friction:** Questionnaire fatigue past ~60 items → validate modular `IPIP-50` (~7 min) vs `IPIP-NEO-120` (~16 min) abandonment rates.
- **Refund risk:** Generic Barnum text, missing explanations for derived labels (`INTJ`, Schwartz estimates), or unclear link expiry / recovery.
- **Mitigations already implemented:** Evidence-cited `interactions.ts`, `<ProvenanceBadge />`, zero-safe missing-data handling, `HTTP 410 REPORT_EXPIRED` recovery screen with `/restore` CTA.

## 5. Synthetic Customer Journey Walkthrough

1. Discovery (`/`) → inspects live consistent `SAMPLE #PZ-8274` → clicks `Get my free mini-report`.
2. Assessment (`/assessment`) → completes 54 items + optional framing scenarios → submits.
3. Free preview → reviews Big Five & provenance badges → clicks unlock (`candidate_d_29_39` test tier).
4. Checkout (`/checkout`) → Stripe test session → webhook fulfills idempotently → sets `HttpOnly` cookie.
5. Dossier (`/report`) → explores `Core`, `Shadow & Values`, `Relational & Cognitive` tabs + exports `1:1`/`4:5`/`9:16` card.
6. Recovery (`/restore` or `410` expired link) → receives single-use SHA-256 recovery link → re-authenticates seamlessly.

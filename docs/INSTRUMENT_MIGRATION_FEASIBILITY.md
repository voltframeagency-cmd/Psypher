# Psypher — Public-Domain Instrument Migration Feasibility Study

- **Updated:** 2026-12-19
- **Mandate:** Evaluate commercially unrestricted / public-domain alternatives BEFORE paying for academic/commercial instrument licenses.
- **Implementation Status:** **Study Complete (`VERIFIED_LOCAL`) — Scoring engine NOT yet migrated pending founder approval.**

> Legal note: This matrix summarizes published author/repository licensing terms retrieved on `2026-12-19` for engineering planning. Confirm final commercial usage and attribution wording with qualified IP counsel before launch.

## 1. Authoritative Instrument Comparison Matrix

| Instrument | Author(s) & Primary Source | Commercial Usage Rights | Attribution Obligations | Translation Rights | Items | Reliability (α) | Validity Evidence | Est. Time | Norms Available | Impl. Complexity | Key Pros & Limitations |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **BFI-2 / BFI-2-S** *(current Quick Scan)* | Soto & John (2017), Colby Personality Lab (`colby.edu`) | **Restricted** — written permission required for commercial use | Required | Controlled by authors | 60 / 30 | Domains ~.84–.90 (BFI-2), ~.73–.84 (BFI-2-S) | Extensive | 5–8 min | Published academic | Already built | Strong brevity & facets, **but creates paid licensing blocker** |
| **IPIP-NEO-120** | John A. Johnson (2014), *J. Res. Pers.* / `ori.org` | **Public Domain** (commercial & non-commercial allowed) | Credit Johnson (2014) + IPIP | Unrestricted | 120 (5 domains, 30 facets) | Domains **.81–.90** (N .90, E .89, O .81, A .86, C .90); facets .63–.88 | Strong (Kajonius & Johnson 2019) | 12–18 min | Large internet reference samples | Low (matches IPIP-NEO-120 structure already in repo) | **Best flagship public-domain Big Five.** Too long for ultra-short scan alone |
| **IPIP-50 / IPIP-100 Big Five Markers** | Lewis R. Goldberg, `ori.org` | **Public Domain** (commercial allowed without permission) | Credit Goldberg + IPIP | Unrestricted | 50 / 100 | 50-item: **.79–.87**; 100-item: **.88–.91** | Benchmark public-domain FFM | 6–10 min (50) | Eugene-Springfield & OpenPsychometrics | Very Low | **Best short-scan public-domain Big Five.** Domain-level only (no 30 facets) |
| **HEXACO-PI-R** | Ashton & Lee (`hexaco.org`) | **Restricted** — paid commercial license required | Required | Author-controlled | 60 / 100 / 200 | High | Extensive | 10–25 min | Published academic | Medium | Gold-standard Honesty-Humility factor, **requires licensing** |
| **IPIP-HEXACO** | Ashton, Lee & Goldberg (2007), `ori.org` | **Public Domain** (commercial allowed) | Credit Ashton, Lee & Goldberg + IPIP | Unrestricted | 240 full / modular subsets | High domain reliability | Strong proxy to HEXACO | 10–25 min (modular) | IPIP / ESCS | Medium | **Public-domain Honesty-Humility** (strong ethical shadow/integrity proxy!) |
| **AAS-12 / RAAS** *(current)* | Collins & Read (1990) / Collins (1996) | **Restricted / Unconfirmed** for commercial products | Required | Share translations w/ author | 12 / 18 | Moderate–high | Extensive | 2–3 min | Academic samples | Already built | Short, **but requires author clearance** |
| **ECR-R / ECR-12** | Fraley et al. (2000) / Wei et al. (2007) | **Restricted** for commercial SaaS without permission | Required | Academic free; commercial restricted | 36 / 12 | High (.86–.95) | Gold-standard adult attachment | 2–6 min | Large web samples (Fraley) | Low | Excellent psychometrics, **still needs written commercial permission** |
| **DTDD (Dirty Dozen)** *(current)* | Jonason & Webster (2010), *Psych. Assess.* | **Restricted** — author/APA copyright | Required | Author-controlled | 12 | Moderate | Widely cited brief DT | 2 min | Academic | Already built | Very short, **requires commercial permission** |
| **SD3 (Short Dark Triad)** | Jones & Paulhus (2014), *Assessment* | **Restricted** — author/Sage copyright | Required | Author-controlled | 27 | Acceptable–good | Strong brief DT | 4–5 min | Academic | Already built | Better facet coverage than DTDD, **requires commercial permission** |
| **IPIP Dark-Trait / Manipulativeness / Callousness Proxies** | Goldberg / IPIP pool (`ori.org`) | **Public Domain** (commercial allowed) | Credit IPIP | Unrestricted | Modular (e.g., 12–30) | Scale-dependent | Construct proxies (not identical to SD3) | 3–6 min | Requires Psypher internal validation | Medium | **Zero licensing barrier**, honest "IPIP-based strategic/interpersonal traits" framing |
| **Schwartz PVQ-21 / PVQ-RR** | Shalom H. Schwartz (ESS / Repository) | **Restricted** — copyrighted; commercial clearance required | Required | Controlled | 21 / 57 | Moderate–high | Extensive cross-cultural | 4–10 min | ESS European norms | Medium | **Cannot be used commercially without license** |
| **IPIP Values / Motivation Proxies** | IPIP item pool (`ori.org`) | **Public Domain** | Credit IPIP | Unrestricted | None exact to Schwartz circumplex | N/A | **No direct Schwartz circumplex equivalent** | N/A | N/A | High | Gap: keep values explicitly disclosed as **derived heuristics** or develop original Psypher items |
| **Cognitive Preference Measures** | Public concept / BFI-derived | **Safe if labeled BFI-derived** (avoid MBTI® / Myers-Briggs® trademarks) | N/A | N/A | 0 extra items | Derived from Big Five | Conceptual mapping only | 0 min | N/A | Built | Never present as independently administered Jungian/MBTI® test |

## 2. Key Strategic Finding
> **IPIP-NEO alone cannot replace every framework Psypher currently displays.**
> - **Big Five:** Clean 100% public-domain migration path exists (**IPIP-50** short / **IPIP-NEO-120** full).
> - **Dark Triad / Shadow:** **IPIP-HEXACO** (Honesty-Humility facets) + **IPIP dark-trait proxies** give a 100% public-domain ethical alternative (avoiding DTDD/SD3 copyright exposure), OR obtain written commercial license for SD3.
> - **Attachment:** **No widely accepted true public-domain adult attachment scale matches ECR-R/AAS** — options are: (a) seek written commercial permission from Fraley (ECR-R) or Collins (AAS), OR (b) author original Psypher behavioral relationship-style items with explicit non-clinical/beta labeling until validated.
> - **Schwartz Values:** **No public-domain IPIP circumplex equivalent** — keep disclosed as a derived orientation or license PVQ-21 separately later.

## 3. Proposed Modular Public-Domain-First Architecture

1. **Module A — Core Short Assessment (~50–60 items, ~7 min, Commercial-Safe Default):**
   - `IPIP-50` Big Five Factor Markers (public domain) + 5 structured Psypher Response Framing Scenarios (proprietary original).
   - Delivers measured Big Five + Scenario Framing + explicitly labeled derived summaries.
2. **Module B — Comprehensive Assessment (+70 items → ~120 items total, ~15 min):**
   - Upgrades Core to `IPIP-NEO-120` (30 facets, public domain).
3. **Module C — Optional Specialized Modules:**
   - **Strategic & Interpersonal Edge:** `IPIP-HEXACO` Honesty-Humility + public-domain IPIP manipulativeness/assertiveness facets (zero DTDD/SD3 licensing blocker).
   - **Relational Attachment Module:** Either licensed ECR-12/AAS **after written permission**, OR original Psypher-authored attachment-reflection items clearly marked `BETA / SELF-REFLECTION`.
4. **Provenance Tagging:** Every report section continues carrying `measured` | `derived_from_bfi` | `derived_heuristic` | `illustrative_contrast` | `self_reflection_original`.

## 4. Recommended Next Step (Pending Founder Decision)
1. Approve building a **parallel `IPIP-50` + `IPIP-NEO-120` scoring track** behind a feature flag (keeping existing `scoring.ts` fixtures intact for comparison).
2. Email Dr. Nancy Collins (AAS) / Dr. Chris Fraley (ECR-R) or draft original Psypher relational reflection items to remove the last licensing dependency.

# Psypher — Experimental Modular Psychometric Architecture

- **Status:** Experimental scaffold behind dev-only feature flag (`NODE_ENV !== "production" && NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL === "true"`)
- **Production Impact:** None — `src/lib/psychology/scoring.ts` remains untouched.
- **Files:** `src/lib/psychology/modular/{flags.ts,registry.ts,engine.ts}`, `src/tests/modular-psychometrics-validation.ts`

## 1. Proposed Progressive Module Structure

| Module ID | Purpose | License Status | Items | Est. Time | Provenance |
|---|---|---|---:|---:|---|
| `ipip-50-v1` | Free Quick Scan (Goldberg Big Five Factor Markers) | Public Domain (`ori.org`) | 50 | ~7 min | Directly assessed (domains only) |
| `ipip-neo-120-v1` | Paid Deep Profile (Johnson IPIP-NEO-120) | Public Domain (`ori.org`) | 120 | ~16 min | Directly assessed (5 domains + 30 facets) |
| `attachment-mod-v1` | Optional Relationship Module | Licensing pending (ECR-12/AAS) or original beta | 12 | ~3 min | Directly assessed |
| `shadow-mod-v1` | Strategic Edge / Integrity (IPIP-HEXACO proxies) | Public Domain candidate | 16 | ~4 min | Directly assessed |
| `values-mod-v1` | Personal Motivations (original beta, non-PVQ) | Original Psypher beta | 10 | ~3 min | Directly assessed (distinct from Schwartz PVQ) |
| `compatibility-mod-v1` | Dyadic comparison (dual consent required) | Derived comparison | 0 | ~1 min | Derived interpretation |

## 2. Scientific Item-Reuse Audit: Can IPIP-50 Feed IPIP-NEO-120?

**Short answer: NO — blind response reuse is scientifically invalid.**

| Dimension | Goldberg IPIP-50 Factor Markers | Johnson IPIP-NEO-120 |
|---|---|---|
| Primary construct target | Lexical Big-Five factor markers (10 items/factor) | Costa & McCrae NEO-PI-R 30 facets (4 items/facet) |
| Factor orientation | *Emotional Stability* (positive) & *Intellect / Imagination* | *Neuroticism* (negative) & *Openness to Experience* |
| Facet resolution | Domain-level only (cannot compute 30 facets) | 30 calibrated facets across 5 domains |
| Verbatim item overlap | Partial (~10–15% depending on exact edition phrasing) | Full 120-item facet key |

**Engineering enforcement:** `canReuseResponses("ipip-50-v1", "ipip-neo-120-v1")` explicitly returns `false` in `registry.ts` and is regression-tested. Only a future, line-by-line verified table of verbatim-identical IPIP `H`-pool item IDs could ever carry forward individual item answers without re-administration.

## 3. Missing-Data & Reproducibility Guarantees

- Each dimension enforces `minCompletionRatio = 0.8`. Missing items **never** fall back to `50` or `3`.
- Out-of-range or unknown item IDs are recorded in `invalidItems` and excluded from scoring.
- Every snapshot outputs a deterministic `reproducibilityDigest` binding `moduleId`, `moduleVersion`, `scoringKeyVersion`, and canonical sorted responses.
- Browser progress save/resume (`saveModuleProgress` / `loadModuleProgress`) validates schema & module version before restoring answers.

## 4. Commercial Trade-Offs

- **Quick Scan (`IPIP-50`, ~7 min):** Low friction for organic acquisition, zero commercial licensing dependency, honest domain-level preview.
- **Deep Profile (`IPIP-NEO-120`, ~16 min):** Substantially richer 30-facet dossier justifying paid conversion, best offered as an upgrade or resumed multi-stage flow after the free preview.
- **Optional Modules:** Avoid forcing every user through 158+ items upfront while keeping every displayed construct backed by directly administered items.

## 5. Completion Burden & Abandonment Risk Comparison (Wave 3D)

| Module Track | Total Items | Est. Completion Time | Expected Drop-Off Risk | Recommended Funnel Placement |
|---|---:|---:|---|---|
| `ipip-50-v1` (Quick Scan) | 50 | ~6–8 min | **Low** | Free acquisition lead magnet |
| `ipip-neo-120-v1` (Deep Profile) | 120 | ~14–18 min | **Moderate–High** (single sitting) | Paid upgrade / save-and-resume multi-step |
| `attachment-mod-v1` | 12 | ~2–3 min | **Very Low** | Optional add-on post-core |
| `shadow-mod-v1` | 16 | ~3–4 min | **Low** | Optional add-on post-core |
| `values-mod-v1` | 10 | ~2–3 min | **Very Low** | Optional add-on post-core |
| `scenarios-mod-v1` | 5 | ~2–3 min | **Very Low** | Optional framing enhancer |
| `IPIP-50 + All Optional` | 93 | ~14–17 min | **Moderate** | Progressive unlock (saves progress per module) |
| `IPIP-NEO-120 + All Optional` | 163 | ~24–30 min | **High** (never force upfront!) | Phased sessions with `saveModuleProgress` |

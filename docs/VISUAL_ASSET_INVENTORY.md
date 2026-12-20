# Psypher — Visual Asset Inventory

- **Updated:** 2026-12-19
- **Rule:** Expressive sculptural renders NEVER represent exact numeric psychometric charts or measurements.

## 1. Nano Banana 3 Format & Transparency Capability Note
- Inside Antigravity, the `image-generator` subagent outputs **opaque `.jpg` renders** directly into the artifact directory (no native RGBA PNG alpha channel export via that tool yet).
- For **true transparent cutouts** in Wave 3 mass production, we will need either a post-processing matte/alpha extraction pipeline (e.g., background removal on clean `#FAFAF8` / `#08080B` studio plates) or direct RGBA-capable API export before generating the full library.
- Do **not** mass-produce hundreds of assets until the founder reviews the visual direction artifact (`visual_direction_review.md`).

## 2. Wave 1 & Wave 2 Art-Direction Library (`public/assets/prestige/concepts/`)

| File | Category | Size | Status | Prompt / Visual Summary |
|---|---|---|---|---|
| `concept-a-stockholm-lab.jpg` | Direction A (Light) | 421,777 bytes | `VERIFIED_LOCAL` | Warm alabaster ceramic monolith + frosted glass prism refracting `#6D28D9` violet beam on `#FAFAF8` |
| `concept-b-obsidian-intelligence.jpg` | Direction B (Dark) | 461,982 bytes | `VERIFIED_LOCAL` | Faceted matte obsidian sculpture + brushed titanium ring + indigo/violet rim on `#08080B` |
| `concept-c-cognitive-refraction.jpg` | Direction C (Prism) | 489,830 bytes | `VERIFIED_LOCAL` | **Retry succeeded!** Translucent optical crystal vessel splitting warm white beam into indigo-violet caustics on `#FAFAF8` |
| `preview-hero-light-stockholm.jpg` | Hero Study (Light) | 401,272 bytes | `VERIFIED_LOCAL` | Right-third monolith + violet refraction with left negative space for headline (16:9) |
| `preview-dossier-cover-obsidian.jpg` | Cover Study (Dark) | 407,823 bytes | `VERIFIED_LOCAL` | Portrait 3:4 milled obsidian slab + brushed titanium ring + violet bevel glow |
| `preview-bigfive-sculptural.jpg` | Big Five Study | 422,638 bytes | `VERIFIED_LOCAL` | 5 minimalist frosted-glass & ceramic forms on `#FAFAF8` plinth (16:9) |
| `preview-checkout-vault.jpg` | Checkout Study | 414,085 bytes | `VERIFIED_LOCAL` | Matte obsidian & titanium key-vessel with `#6D28D9` crystal seal on `#08080B` (16:9) |
| `preview-shadow-attach-sculptural` | Shadow/Attach Study | N/A | `BLOCKED` | Hit `HTTP 503 UNAVAILABLE` on `gemini-nano-banana-3`; queued for retry |

## 3. Existing Prestige Assets (`public/assets/prestige/`)
- `moment-authority-monolith.jpg` (460,099 bytes)
- `moment-dossier-vault.jpg` (463,446 bytes)
- `moment-signature-emblem.jpg` (463,457 bytes)

## 4. Local Visual Review Gallery
- Interactive dual-theme review page available at `/visual-gallery` (`src/app/visual-gallery/page.tsx`), protected by `X-Robots-Tag: noindex` and `robots.txt` disallow. Includes Light/Dark theme toggle, Reduced Motion preview toggle, Concepts A–C, Wave 2 Preview Kit, Existing Prestige Assets, and 6-layer architecture breakdown.

## Wave 3B — Nano Banana 3 Lock Redesign & Asset Archiving (2026-12-20)
- Generated 3 security artifacts referencing `preview-checkout-vault.jpg`:
  - `public/assets/prestige/locks/lock-l1-obsidian-alpha.webp` (`20 KB`, `356×560`, active in Section 4)
  - `public/assets/prestige/locks/lock-l2-vault-alpha.webp` (`37 KB`, `560×513`, `/visual-gallery`)
  - `public/assets/prestige/locks/lock-l3-optical-seal-alpha.webp` (`29 KB`, `560×548`, `/visual-gallery`)
- Raw PNG/MP4/JPEG masters archived outside `public/` in `assets-masters/` (`report/`, `neural_sequence/`, `landing/`, `prestige/locks/`).
- Active neural sequence: `public/assets/neural_sequence_webp/` (48 frames + poster, `1.63 MB`).

## Wave 3C — Lock Refinement & Archival Policy (2026-12-20)
- Refined `public/assets/prestige/locks/lock-l1-obsidian-alpha.webp` (`24 KB`, `352×560`) with tightened matte + outer border color decontamination; anchored clear of blurred teaser line in Section 4 (`wave3c_section4_l1_clean.png`).
- Added Section `03B` side-by-side in-component `#PZ-8274` card comparison of **L1**, **L2**, and **L3** in `/visual-gallery` (`wave3c_locks_in_context.png`).
- Added `assets-masters/README.md` and ignored local-only raw backup dirs (`assets-masters/landing/`, `assets-masters/prestige/`) in `.gitignore` while keeping all originals preserved on disk.

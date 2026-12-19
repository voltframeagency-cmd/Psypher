# Psypher — Visual Asset Inventory

- **Updated:** 2026-12-19
- **Rule:** Never use generated images to depict exact numeric psychometric data or charts.

## Existing Prestige Assets (`public/assets/prestige/`)
| File | Size | Purpose | Status |
|---|---|---|---|
| `moment-authority-monolith.jpg` | 460,099 bytes | Editorial monolith artwork | `IMPLEMENTED` |
| `moment-dossier-vault.jpg` | 463,446 bytes | Vault / access visual | `IMPLEMENTED` |
| `moment-signature-emblem.jpg` | 463,457 bytes | Signature card visual | `IMPLEMENTED` |

## Wave 1 Art-Direction Concepts (`public/assets/prestige/concepts/`, Nano Banana 3)
| File | Direction | Size | Status | Prompt Summary |
|---|---|---|---|---|
| `concept-a-stockholm-lab.jpg` | A — Stockholm Minimalist Laboratory | 421,777 bytes | `VERIFIED_LOCAL` | Alabaster matte ceramic monolith + frosted optical prism refracting `#6D28D9` violet beam on `#FAFAF8` backdrop; 16:9, no text/logos |
| `concept-b-obsidian-intelligence.jpg` | B — Obsidian Psychological Intelligence | 461,982 bytes | `VERIFIED_LOCAL` | Faceted matte obsidian sculpture + recessed brushed titanium concentric ring + subtle indigo/violet rim light on `#08080B`; 16:9, no text/logos |
| `concept-c-cognitive-refraction` | C — Translucent Glass & Optical Refraction | N/A | `BLOCKED` | Generation failed with server capacity error (`HTTP 503 UNAVAILABLE` for `gemini-nano-banana-3`); retry when capacity returns |

## Legacy Raster Assets (Audit Needed in Wave 2)
- `public/attachment.png`, `cognitive.png`, `drivers.png`, `language.png`, `ocean.png`, `resilience.png`, `shadow.png`
- `public/assets/card-01-transparent.png` … `card-07-transparent.png`, `core-drivers-transparent.png`, `report.png`
- `public/assets/neural_sequence/ezgif-frame-001.jpg` … `240` (evaluate weight/AVIF/WebP compression & LCP impact in Wave 3)

## Next Asset Production Steps (Post-Concept Review)
1. Founder selects primary direction (Concept A light-editorial vs. Concept B dark-obsidian vs. dual-theme pairing).
2. Retry Concept C when Nano Banana 3 capacity is available.
3. Convert approved masters to responsive WebP/AVIF derivatives and add alt-text manifest.
4. Generate reusable deterministic assets for the 5 Big Five traits, 3 Dark Triad dimensions, 4 attachment patterns, OG images, and shareable card textures (1:1, 4:5, 9:16).

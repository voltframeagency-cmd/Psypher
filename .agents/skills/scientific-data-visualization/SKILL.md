---
name: scientific-data-visualization
description: Standards for truthful, high-clarity psychometric charts and visual encoding in Psypher reports. Covers non-normative 0-100 axes, within-domain facet dispersion plots, paired metaphor sculptures, accessibility, and print fidelity. Use when building or editing report SVGs, radar/bar/dot plots, comparison views, or sculpture frames.
---

# Scientific Data Visualization Skill

Original visual-encoding rules ensuring Psypher's charts feel museum-grade while remaining rigorously honest about measurement precision.

## 1. Never Hide Dispersion Behind an Average
- Broad Big Five domain scores hide dramatic facet splits.
- Pair every domain score with a **within-domain facet dispersion dot-plot** showing:
  - Full `0–100` linear horizontal axis (never truncated to exaggerate tiny differences).
  - Subtle vertical reference guides at `35` and `65` (labeled as interpretive raw-scale band boundaries, NOT population norms).
  - Soft connecting range bar between lowest and highest facet inside the domain.
  - Individual circular markers for all 6 facets with accessible `<title>` tooltips showing `CODE Label: SCORE%`.
  - Solid primary tick marking the domain mean.

## 2. Truthful Precision & Labels
- Round displayed raw linear percentages consistently to integers; never show fake decimals like `79.34%` that imply spurious psychometric precision.
- Label scales explicitly (`0–100 linear raw scale · non-normative`).
- For missing or invalid facets (`score === null`), render `N/A` and omit the marker—never plot `0` or `50` as placeholders.

## 3. Data Ink vs. Decorative Sculpture
- Keep **quantitative charts** (SVG dot-plots, progress bars, spread indicators) pure, flat, geometric, and instantly scannable.
- Reserve **curated Nano Banana 3 sculptural renders** for editorial meaning: commissioned cover identity, Strength vs. Overextension paired state transitions, and chapter divider plates.
- Never distort data geometry inside decorative artwork or imply a 3D render is a computed mathematical graph.

## 4. Dual-Theme, Accessibility & Print Standards
- Provide explicit `role="img"` and descriptive `aria-label` on SVG charts and meaningful EN/ES `alt` text on all sculptures.
- Maintain legible contrast in both Obsidian (`#08080B` / `#0F1016` surfaces) and Stockholm (`#FAFAF8` / `#FFFFFF` surfaces) without flash transitions.
- Use `print:bg-white print:text-black` and avoid clipped overflow so printable A4/PDF dossiers preserve every bar, marker, and label cleanly.
- Keep sculpture asset sizes optimized (`WebP`, square `768×768` or plate `960×540`, `≤ 150 KB` each) and strictly scoped to dossier routes so `/` landing performance stays protected.

# Psypher Flagship Design Loop — Measurable Bar (`bar.md`)

Extracted from the approved Stockholm Minimalist Laboratory & Obsidian Intelligence references (`public/assets/prestige/concepts/concept-b-obsidian-intelligence.jpg`, `preview-hero-light-stockholm.jpg`, `preview-dossier-cover-obsidian.jpg`) and `docs/DESIGN_SYSTEM.md`.

Every line below is observable in rendered pixels or automated DOM measurements (never subjective adjectives).

## Piece 1 — Landing Hero (`/`)

1. **Above-the-fold containment (`1440x900` and `390x844`):** Display H1, lead paragraph, primary CTA button, and video backdrop are completely visible above the fold with `scrollWidth <= innerWidth` (`0px` horizontal overflow) and zero text clipping.
2. **Type scale hierarchy:** Display H1 is at least `3.5x` the lead/body font size on desktop, with at most `3` distinct type sizes visible in the hero frame (nav links, display H1, lead/CTA copy).
3. **Accent restraint:** Psypher Violet (`#6D28D9` / `#7C3AED`) appears on at most `2` focal UI elements inside the hero frame (primary CTA button and brand/video refraction light — no cluttered violet badges or competing glow blobs).
4. **Media integrity & readability scrim:** Hero video (`public/assets/hero-bg.mp4`) loads from same-origin with HTTP `200`/`206`, `readyState >= 2`, `videoWidth > 0`, and plays visibly on the right side of the frame behind a left-to-right dark scrim delivering high foreground text legibility (`>= 7:1` perceived contrast for `#F5F0EB` text over `#08080B` scrim). `0` console errors and `0` HTTP 403/404 responses on `/`.
5. **Negative space & framing:** At least `35%` of the hero frame reads as quiet breathing room (clean margin/notch around the hero container and unobstructed dark/atmospheric space around the text block), with zero overlapping floating cards or decorative bloat.

## Piece 2 — Flagship Report Overview (`/report?demo=true`)

6. **Report integrity & mobile safety:** Cover and overview preserve crisp contrast between foreground text and surface tokens (`#08080B`/`#0F1020` dark or `#FAFAF8` light — no pale text on cream cards), zero broken `<img>` elements (`naturalWidth > 0` for visible imagery), and `0px` horizontal overflow at `390x844` mobile and `1440x900` desktop.

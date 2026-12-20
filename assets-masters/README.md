# Psypher — Archived Source Masters (`assets-masters/`)

Raw uncompressed source assets live outside `public/` so Next.js deployments stay lean while original artwork and media remain preserved for future edits or re-exports.

| Directory | Contents | Tracking Policy | Active Runtime Equivalent |
|---|---|---|---|
| `assets-masters/report/` | Original uncompressed PNG & base64-PNG-wrapped Canva SVG report icons (~141 MB) | Tracked in Git via `git mv` (full history preserved) | `public/assets/report/icons/*.webp` (`0.67 MB`) |
| `assets-masters/neural_sequence/` | Original 240 JPEG frames (`9.49 MB`) | Tracked in Git via `git mv` | `public/assets/neural_sequence_webp/` (48 WebPs + poster, `1.63 MB`) |
| `assets-masters/landing/` | Original `hero-bg-master.mp4` (`4.17 MB`) | Local backup only (`.gitignore`) | `public/assets/hero-bg.mp4` (`1.33 MB`) |
| `assets-masters/prestige/locks/` | Raw 1024×1024 PNG lock renders (`L1`, `L2`, `L3`) | Local backup only (`.gitignore`) | `public/assets/prestige/locks/lock-*-alpha.webp` (`20–37 KB`) |

**Policy:** Never delete original masters. Keep only optimized runtime derivatives inside `public/`.

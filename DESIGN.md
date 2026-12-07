# Spin & Know: Editorial Design Direction

## Design Read
Reading this as an architectural, slow-choreographed party-game web app for friends playing together on phones and laptops, in a quiet gallery-grade editorial style, dial `ENERGY 2 / RHYTHM 2 / MOTION 3`.

## Stack & Justification
React 19, TypeScript, and Framer Motion deliver 60fps GPU-composited slow deceleration wheel physics, SVG self-drawing brass hairlines, and staggered line-by-line typography reveals inside a self-contained offline build.

## Identity, Dials & Motif
- **Identity and name:** Spin & Know (editorial wordmark in Cormorant Garamond 500/600 paired with a thin geometric tonal circle-and-brass-line emblem).
- **Personality and mood:** Warm, poised, and deliberate, like an architectural linen-bound conversation deck on a quiet living-room table. Zero saturated colors, zero neon, zero snap transitions.
- **Dials:**
  - `ENERGY: 2` (composed editorial restraint with large display contrast and unhurried breathing room)
  - `RHYTHM: 2` (consistent gallery layout across Setup and Play, alternating open type and hairline-framed stages)
  - `MOTION: 3` (slow, deliberate choreography on `cubic-bezier(0.22, 1, 0.36, 1)`: 800-1000ms staggered load, 450ms floating labels, 600ms drawing brass underlines, 700ms button fill sweeps, 6.5s wheel spin with 1s winner glow, 900ms question card rise + 300ms line-by-line reveal, 800ms penalty box with drawing brass border; simplified to 150ms opacity transitions under `prefers-reduced-motion`)
- **Identity motif:** A single thin brass line that draws itself (under inputs, around the wheel, under titles, around the active level and penalty box).

## Verified Color Palette (WCAG AA Checked, Zero Saturated Hues)

### Light Mode
| Token | Hex | Role | Contrast Check |
|---|---|---|---|
| `--bg-page` | `#F3EEE6` | Ivory ground | Base ground |
| `--bg-card` | `#FAF7F2` | Elevated Ivory surface | `15.60:1` with Charcoal |
| `--bg-subtle` | `#E7E1D7` | Tonal Ivory-Stone surface | `12.60:1` with Charcoal |
| `--text-primary` | `#1A1C20` | Charcoal primary text & wheel lines | `14.77:1` on Ivory |
| `--text-muted` | `#5F5B53` | Darkened Stone for small readable text (`#8C877D` reserved for hairlines/borders) | `5.85:1` on Ivory, `6.37:1` on Card |
| `--border-strong` | `#1A1C20` | Charcoal hairline outlines | `14.77:1` on Ivory |
| `--border-stone` | `#8C877D` | Stone structural hairlines & resting rules | Divider / border |
| `--accent` | `#A98A5A` | Brass accent (drawing lines, pointer, active level border, Charcoal text fills) | `5.26:1` with Charcoal text |
| `--accent-text` | `#775E36` | Darkened Brass for small labels on Ivory | `5.29:1` on Ivory, `5.71:1` on Card |
| `--error-text` | `#6B3E2E` | Muted warm umber for inline error copy | `7.60:1` on Ivory |

### Dark Mode
| Token | Hex | Role | Contrast Check |
|---|---|---|---|
| `--bg-page` | `#121417` | Graphite ground | Base ground |
| `--bg-card` | `#1A1D22` | Elevated Graphite surface | `14.63:1` with Ivory |
| `--bg-subtle` | `#242830` | Tonal Graphite-Slate surface | `12.80:1` with Ivory |
| `--text-primary` | `#F3EEE6` | Ivory primary text | `15.98:1` on Graphite |
| `--text-muted` | `#A5A096` | Lightened Stone for small readable text | `7.09:1` on Graphite, `6.49:1` on Card |
| `--border-strong` | `#F3EEE6` | Ivory focus outlines & active rings | `15.98:1` on Graphite |
| `--border-stone` | `#8C877D` | Stone structural hairlines | `5.16:1` on Graphite |
| `--accent` | `#C2A26F` | Brass accent (drawing lines, pointer, active fills with Graphite text) | `7.64:1` with Graphite |
| `--error-text` | `#D6A594` | Muted warm clay for inline error copy | `8.20:1` on Graphite |

### Tonal Wheel Slices (No Rainbow Colors)
- **Light Mode:** Ivory-Card (`#FAF7F2` / `#1A1C20`, `15.60:1`), Stone-Tint (`#DDD7CE` / `#1A1C20`, `11.93:1`), Charcoal (`#1A1C20` / `#F3EEE6`, `14.77:1`), Brass-Tint (`#DFD2BC` / `#1A1C20`, `11.44:1`).
- **Dark Mode:** Graphite-Card (`#1E2126` / `#F3EEE6`, `13.80:1`), Stone-Dark (`#373A3F` / `#F3EEE6`, `10.00:1`), Ivory-Warm (`#E7E1D6` / `#121417`, `14.18:1`), Brass-Muted (`#C2A26F` / `#121417`, `7.64:1`).

## Typography
- **Display (titles, questions, player names):** `'Cormorant Garamond', Georgia, serif` (weights `500` and `600`, italic `500`), large display scale only with tight tracking and generous line height.
- **Body and UI (labels, buttons, form fields):** `'Hanken Grotesk', system-ui, sans-serif` (weights `400` and `500`), generous `1.65` line height, modest small-caps UI labels (`all-small-caps`, `0.06em` tracking).
- Loaded from Google Fonts with `display=swap` and real system fallbacks.

## Written Visual Decisions (R-31)
- **Palette & Stone Adjustment (R-01, R-25, R-29):** Un-saturated Ivory/Charcoal/Stone + single Brass accent creates calm tabletop contrast; Stone (`#8C877D`, `3.09:1` on Ivory) is restricted to hairlines while small text uses `#5F5B53` (`5.85:1`) in Light mode and `#A5A096` (`7.09:1`) in Dark mode to pass WCAG AA cleanly.
- **Typography (R-06):** High-contrast Cormorant Garamond 500/600 brings classic printed salon gravity to prompts and names, paired with Hanken Grotesk 400/500 for legible form fields and modest small-caps labels.
- **Identity Motif (R-31):** The self-drawing `1px`/`1.5px` Brass line unifies every transition: title hairlines, floating input underlines, level selector perimeters, wheel outer ring, wildcard slice accents, timer ring, challenge top line, and penalty frame.
- **Motion Spec (`MOTION 3`, R-19):** Unhurried `cubic-bezier(0.22, 1, 0.36, 1)` motion (6.5s wheel deceleration, 700ms hover sweeps, 900ms card rise + 300ms line reveals, 800ms group vote and penalty fades) makes every turn feel intentional, collapsing to 150ms opacity transitions under `prefers-reduced-motion`.

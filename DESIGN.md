# Spin & Know: Pop-Arcade Tabletop Design Direction

## Design Read
Reading this as an energetic, tactile, game-show-inspired tabletop party app for friends gathered around phones and laptops, in a bold **Pop-Arcade Tabletop** style, dial `ENERGY 4 / RHYTHM 3 / MOTION 4`.

## Stack & Justification
React 19, TypeScript, and Framer Motion deliver 60fps spring-physics card pops, counter-rotating dual-ring carnival wheel deceleration, rim marquee chase lights while spinning, and a zero-dependency `<canvas>` celebratory confetti burst inside a fast static Vite bundle.

## Identity, Dials & Motif
- **Identity and name:** Spin & Know (bold rounded display wordmark in `Fredoka` 600/700 paired with a 4-wedge Coral/Gold/Cobalt/Emerald carnival wheel mark).
- **Personality and mood:** Warm, electric, tactile, and joyful, like opening a beloved modern indie board-game box on game night. Bold ink borders, physical 3D pressable buttons, rich non-muddy colors, zero generic blue-purple AI gradients, zero decorative emoji.
- **Dials:**
  - `ENERGY: 4` (vibrant multi-hue carnival wheel, distinct category color coding, celebratory confetti bursts on win and round completion)
  - `RHYTHM: 3` (asymmetric hero wheel stage paired with tactile card decks, distinct card silhouettes per prompt type: Question, Challenge, Truth/Dare pair, Vote, Forfeit)
  - `MOTION: 4` (snappy spring choreography `stiffness: 380, damping: 24` and overshoot bounce `cubic-bezier(0.34, 1.56, 0.64, 1)` on buttons/cards, 6.5s wheel spin with 16 chasing rim bulbs ONLY during active spins, `<canvas>` confetti bursts on win/round complete; simplified cleanly to 150ms opacity transitions with zero confetti under `prefers-reduced-motion`)
- **Identity motif:** Crisp `2.5px` midnight-ink framing paired with solid `0 5px 0` tactile offset shadows that physically compress (`translateY(3px)`) on press.

## Verified Color Palette (WCAG AA Checked)

### Light Mode ("Sunlit Game-Show Studio")
| Token | Hex | Role | Contrast Check |
|---|---|---|---|
| `--bg-page` | `#FFF7E6` | Warm Buttercream stage ground | Base ground |
| `--bg-card` | `#FFFFFF` | Crisp game-card surface | `17.40:1` with Ink |
| `--bg-subtle` | `#FDECC8` | Warm Honey-Cream inset surface | `14.80:1` with Ink |
| `--text-primary` | `#18181B` | Deep Midnight Ink text & card outlines | `16.62:1` on Buttercream |
| `--text-muted` | `#4A495A` | Slate Ink for captions & hints | `8.24:1` on Buttercream, `8.78:1` on White |
| `--accent` | `#D93218` | Electric Vermilion Coral primary CTA & Dare fill | `4.75:1` with `#FFFFFF` |
| `--accent-text` | `#C82810` | Deep Coral for small labels on White/Cream | `5.57:1` on White, `5.23:1` on Cream |
| `--gold` | `#FFB703` | Marigold Trophy Gold (Wildcards, Forfeits, Fun & Silly) | `10.15:1` with `#18181B` |
| `--cobalt` | `#1D4ED8` | Arcade Cobalt (Question Deck, Truth, Ice Breaker, Asker) | `6.70:1` with `#FFFFFF` |
| `--emerald` | `#047857` | Mint Emerald (Completed states, Getting Closer) | `5.48:1` with `#FFFFFF` |
| `--berry` | `#BE185D` | Berry Punch (Deep Dive, Crowd Favorite) | `6.04:1` with `#FFFFFF` |
| `--teal` | `#0F766E` | Carnival Teal (6th wheel slice) | `5.47:1` with `#FFFFFF` |

### Dark Mode ("Midnight Game-Show Lounge")
| Token | Hex | Role | Contrast Check |
|---|---|---|---|
| `--bg-page` | `#111322` | Deep Royal Midnight stage ground | Base ground |
| `--bg-card` | `#1B1F38` | Elevated Midnight Stage card | `15.88:1` with Cream |
| `--bg-subtle` | `#252B4B` | Inset Indigo-Slate surface | `13.20:1` with Cream |
| `--text-primary` | `#FFFDF7` | Warm Cream primary ink | `18.11:1` on Midnight |
| `--text-muted` | `#C4C8E2` | Soft Periwinkle-Cream secondary copy | `9.78:1` on Card |
| `--accent` | `#FF5B3B` | Bright Vermilion Coral primary CTA | `5.08:1` with `#111322` |
| `--accent-text` | `#FF8566` | Bright Coral label text on Dark cards | `6.77:1` on Card |
| `--gold` | `#FFC933` | Bright Trophy Gold | `10.51:1` on Card |
| `--cobalt` | `#38BDF8` | Electric Sky Cobalt text accent | `7.54:1` on Card |
| `--emerald` | `#34D399` | Electric Mint text accent | `8.40:1` on Card |

### 6-Color Carnival Wheel Slices + Trophy Gold Wildcards
- **Coral:** `#D93218` / `#FFFFFF` (`4.75:1`)
- **Gold:** `#FFB703` / `#18181B` (`10.15:1`)
- **Cobalt:** `#1D4ED8` / `#FFFFFF` (`6.70:1`)
- **Emerald:** `#047857` / `#FFFFFF` (`5.48:1`)
- **Berry:** `#BE185D` / `#FFFFFF` (`6.04:1`)
- **Teal:** `#0F766E` / `#FFFFFF` (`5.47:1`)
- **Wildcard Gold:** `#FFD12A` / `#18181B` (`12.15:1`)

## Typography
- **Display (titles, wheel slices, prompt cards, badges):** `'Fredoka', system-ui, sans-serif` (weights `500`, `600`, `700`), bold joyful geometry built for quick living-room legibility.
- **Body & UI (controls, form inputs, descriptions, counters):** `'Plus Jakarta Sans', system-ui, sans-serif` (weights `400`, `500`, `600`, `700`, `800`), crisp numerals (`tabular-nums`) and energetic micro-labels.

## Written Visual Decisions (R-31)
- **No AI Slop Gradients (R-01):** Uses flat sunlit Buttercream / Midnight Navy grounds with vibrant solid tabletop pigments (Vermilion Coral, Marigold Gold, Arcade Cobalt, Mint Emerald, Berry) instead of purple-blue SaaS gradients or blurry glowing orbs.
- **Meaningful Color Dots & Stripes (R-31):** Every player chip dot maps directly to that friend's actual wheel slice color; card top bars mark real card categories (Ice Breaker, Getting Closer, Deep Dive, Fun & Silly, Truth, Dare, Forfeit).
- **Motion With Restraint (R-19):** Wheel rim marquee lights chase ONLY while spinning; confetti fires ONLY on real win and round-complete events; zero endless idle loops.

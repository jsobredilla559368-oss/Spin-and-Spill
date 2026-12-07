# Spin & Know

Spin & Know is a tabletop party game built with **React, TypeScript, Vite, and Framer Motion**. Friends take turns spinning a tonal wheel to draw conversation prompts across 4 intensity levels, with optional harmless penalties and 5 configurable **Fun modes** (Wildcard slices, Group vote, Timer ring, Challenge cards, and Streaks & badges).

## How to run

Install dependencies once:

```powershell
npm install
```

Start the local dev server:

```powershell
npm run dev
```

Or build the standalone production folder (`dist/`) and preview it locally offline:

```powershell
npm run build
npm run preview
```

Because browsers block `fetch()` requests over `file://`, always serve the app (or `dist/`) over HTTP using `npm run dev`, `npm run preview`, `npx serve dist`, or `python -m http.server --directory dist 8000`. Everything runs locally with no backend required.

## Fun modes

Configure all 5 modes inside the **Fun modes** section in Setup (saved in `localStorage`):

- **Wildcard slices** (default On): Adds up to 3 special Brass slices (`Double Question`, `Pass to a Friend`, `Group Question`, `Swap Level`) alongside equal player slices once 3+ players join, capped at 25% of the wheel.
- **Group vote** (default On): Shows a post-answer rating card (`Loved it`, `Interesting`, `Want more`) with a tally reveal.
- **Timer ring** (default Off): Adds an optional 30s or 60s Brass countdown ring around prompts with Pause/Resume and a gentle finish notice (never auto-skips).
- **Challenge cards** (default On): Mixes occasional clean tabletop dares and speed prompts from `challenges.json` into spins (1 in 8 chance on player slices).
- **Streaks & badges** (default On): Awards end-of-round honors (`Most Open`, `Crowd Favorite`, `Brave Skipper`, `Unbroken Streak`) based strictly on real turn counts.

## Guided table tour

First-time players see an interactive **Let's get started** chat-bubble tour after entering the table, covering the Game Mode switch, player entry, intensity or Truth or Dare rules, Fun modes, wheel preview, and penalty controls. Players can replay mode-specific Setup or Table tips anytime from the **Guide** button in the header (`Escape`, `ArrowLeft`, and `ArrowRight` keys supported).

## Truth or Dare mode (Concentric Twin Wheel)

Switch between **Question Deck** and **Truth or Dare** in Setup or between spins at the table:

- **Concentric twin wheel:** No pre-written questions from `questions.json` are drawn. One spin turns two opposite-spinning rings so the inner counter-clockwise ring lands on **Who Asks** and the outer clockwise ring lands on **Who Answers** (guaranteed two distinct friends).
- **Live Truth or Dare + Refuse forfeits:** The Answerer picks **Truth** or **Dare** while the Asker delivers the prompt live. Refusing draws a harmless forfeit from `penalties.json` (or skips cleanly if Penalties are Off).
- **Mode-aware Fun modes:** **Group vote**, **Timer ring**, and **Truth/Dare round badges** (`Daredevil`, `Truth Seeker`, `Crowd Favorite`, `Brave Skipper`, `Unbroken Streak`) stay active while **Wildcard slices** and **Challenge cards** pause automatically so both wheel rings stay 100% players.

## How to add questions, penalties, or challenges

`questions.json`, `penalties.json`, and `challenges.json` live at the repository root and are automatically served in dev and copied into `dist/` during builds.

- **Questions (`questions.json`):** `{ "id": "ib-121", "level": "Ice Breaker" | "Getting Closer" | "Deep Dive" | "Fun & Silly", "category": "...", "text": "..." }`
- **Penalties (`penalties.json`):** `{ "id": "pen-049", "type": "physical" | "spoken", "text": "..." }`
- **Challenges (`challenges.json`):** `{ "id": "ch-025", "category": "Speed Round" | "Storyteller" | "Tabletop Twist" | "Group Play", "text": "..." }`

Keep all entries strictly clean (no insults, indecency, discrimination, trauma, health, religion, politics, money, or sexuality) and avoid em dashes.

## Validation, typecheck, and tests

Run all checks after any edit:

```powershell
npm run typecheck
npm test
npm run validate
npm run build
```

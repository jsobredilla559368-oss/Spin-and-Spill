# Spin & Know

Spin & Know is a tabletop party game built with **React, TypeScript, Vite, and Framer Motion**. Friends take turns spinning a tonal wheel to draw from **1,500 clean conversation prompts across 6 intensity levels** (`Ice Breaker`, `Getting Closer`, `Deep Dive`, `Fun & Silly`, `Hot Seat`, and `After Hours`), with optional harmless penalties (including Remote Call mode) and 5 configurable **Fun modes** (Wildcard slices, Group vote, Timer ring, Challenge cards, and Streaks & badges).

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

Because browsers block `fetch()` requests over `file://`, always serve the app (or `dist/`) over HTTP using `npm run dev`, `npm run preview`, `npx serve dist`, or `python -m http.server --directory dist 8000`. Local table play works completely offline, and Live Online Rooms sync over Supabase Realtime when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured (see `.env.example`).

## Live Online Multiplayer Rooms

Play on one shared screen (**Local table**) or open a **Skribbl.io-style Live Room** from Setup where friends join on their own phones or laptops via a 6-character code or `?room=XXXXXX` invite link:

- **Live synchronized action across all 6 modes:** Every player watches the wheel spin, settle, flip Casino Wild / Jackpot / Doom cards, roll Sing with a Twist reels, snap Movie Clapperboards, and open Carrot boxes in real time.
- **Private per-device secret views:** In **King's Game**, each player sees only their own secret number (`#1..#(N-1)` or `KING`) on their own screen while everyone else sees a locked mask. In **Carrot in a Box**, only the Bluffer sees inside Box A during the private peek while the Swapper and crowd see a sealed suspense card.
- **Turn-aware controls + Host override:** The active player taps their own turn buttons directly, everyone casts their own live Group Vote (`Loved it`, `Interesting`, `Want more`) before tally reveal, and the Host can toggle **Host override** anytime if someone steps away.
- **Live Activity Feed, Room Chat, Reactions & Automatic Host Failover:** Docked live ticker and room chat (responsive slide-up sheet on mobile), 1-tap floating reaction bursts (`CLAP`, `LOL`, `SHOCK`, `FIRE`, `SUS`), live online presence dots, Spectator late-joining, and automatic Host failover preserving round progress and carried-over Golden Shields & Power Deflects.

## Fun modes

Configure all 5 modes inside the **Fun modes** section in Setup (saved in `localStorage`):

- **Wildcard slices** (default On, with **Standard** or **UNO Chaos** density): Adds gleaming Gold **WILD**, Obsidian **DOOM**, and Royal Sapphire **JACKPOT** slices right onto the wheel for 2 to 12 players, drawing from 64 unique UNO, Jackpot & Casino cards (`wildcards.json`) across 5 tiers: **VIP Gold** (collectible Golden Shields, Safe Passes, Dealer's Choice), **UNO Action** (`+2`, `+4`, `UNO Reverse`, `All-In`, `Wild Level Shift`), **Table Curses** (pinned speech/timer modifiers), **Cards of Doom** (`The Card of Doom`, `Double Doom`, `Doom Roulette`, `Streak Wipeout`), and **Royal Sapphire Jackpot** (`+2 Golden Shields`, `Shield Heist`, `Immunity Crown`, `Table Tribute -> Hot Seat`, `Platinum High Roller` with `+1 Shield` + `+1 Power Deflect`). Earned Golden Shields and Power Deflect cards **carry over across rounds** and persist across browser refreshes, with a **"Carrying into Round N"** inventory strip in the round-complete modal. Landing on a special slice opens the interactive **3D Tap-to-Flip Casino Felt Spotlight** with holographic foil sheen, custom casino/jackpot/doom audio, Golden Shield blocking, and **High Roller / Jackpot Winner / Doom Survivor / Shield Master** round badges.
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

## The King's Game mode (Secret Slips & Numbers Wheel)

Switch to **King's Game** with 3 to 12 players in Setup or at the table:

- **Private pass-and-peek slip draw:** Shuffles `N` face-down royal slips (`1 King` + secret numbers `#1` to `#(N-1)`). Each player picks a card privately, peeks, and taps **Hide & pass** before the next player looks.
- **King's Decree & Secret Numbers Wheel:** Once everyone draws, the King is revealed while all numbers stay secret. The King taps secret numbers manually or spins the **Secret Numbers Wheel** (`#1..#(N-1)`), speaks a dare aloud (with an optional **Need a dare idea?** spark from `kingDares.json`), and flips open who holds the called numbers.
- **Fair crown rotation & forfeits:** Refusing a decree draws a harmless forfeit from `penalties.json` (when Penalties are On). After each decree, slips reshuffle for a new King until every player has worn the crown once, awarding Royal Round Badges (`Most Called Subject`, `Fearless Subject`, `Crowd Favorite`, `Brave Skipper`, `Unbroken Streak`).

## Carrot in a Box mode (Twin-Wheel Bluffing Duel)

Switch to **Carrot in a Box** with 2 to 12 players in Setup or between turns at the table:

- **Concentric twin wheel pairing:** One spin turns both rings in opposite directions so the inner ring chooses the **Bluffer** (peeks inside Box A first) and the outer ring chooses the **Swapper** (decides Keep or Swap).
- **Dynamic Stage Spotlight & Interactive 3D Removable-Lid Boxes:** Once the twin wheel finishes choosing the Bluffer and Swapper, the wheel docks smoothly aside (`mini` sidekick on desktop / compact horizontal dock on mobile) and giant interactive CSS 3D Pop-Arcade boxes take center stage. Everyone looks away while the Bluffer drags Box A's 3D lid upward (or taps) to peek privately at the **Carrot** or hollow **Empty Box**, then snaps the lid shut to start the built-in **Bluff Clock** (`15s` / `30s` / `60s`, default `30s`). While time ticks down, the Swapper can tap **Swap boxes!** and **Swap back!** freely to slide the sealed 3D boxes across the table without opening them, aided by optional **Grill questions** and **Bluff tactics** from `carrotBluffs.json`.
- **Lock at 0s, pull lids off & Bluff Badges:** When time runs out (or players tap **Lock boxes early**), both 3D boxes lock while still sealed. Players drag each 3D lid upward (or tap) one box at a time for suspense, or click **Pop both lids open**, revealing who holds the carrot (`+1 Carrot`), optionally dealing a harmless forfeit to the empty-box holder when Penalties are On, and awarding **Bluff Badges** (`Carrot Hoarder`, `Master Bluffer`, `Human Lie Detector`, `Crowd Favorite`, `Unbroken Streak`) once everyone faces the boxes.

## Sing with a Twist mode (2-Reel Arcade Slot Machine)

Switch to **Sing with a Twist** with 2 to 12 players in Setup or between turns at the table:

- **Singer Wheel -> Stage Spotlight -> 2-Reel Arcade Slot Machine:** Spin the wheel to pick who takes the mic, then watch the wheel dock smoothly aside while a Pop-Arcade **2-Reel Slot Machine** takes center stage. Drag the physical arcade lever downward (or tap) to roll **Reel 1 (Song)** and **Reel 2 (Twist)** with staggered mechanical lock-in.
- **104 Iconic Hits with Embedded YouTube Karaoke Lyrics, Custom Songs & Free Song Re-Roll:** Filter across `All Vibes`, `Pop Anthems`, `Throwbacks`, `Disney & Movies`, `Karaoke Classics`, `Indie & Alt Pop`, or `OPM Hits` in Setup, and add up to 30 **Custom Songs** with optional YouTube URLs (saved in `localStorage`). Once both slot reels lock, a 16:9 **YouTube Karaoke with Lyrics** player slides open and starts playing automatically with the rolled **Twist** pinned directly above the video, an optional **Autoplay** pill (`On` by default), an **Expand theater** view that widens the lyrics without restarting playback, and a quick **Use another YouTube link** / **Find another version on YouTube** fallback. Don't know the rolled song? Every singer gets **1 free Re-roll Song** lifeline that re-spins only Reel 1 while keeping the rolled Twist locked.
- **Crowd Applause, Stage Fright Forfeits & Karaoke Badges:** Tap **Nailed it!** for Group Vote applause and confetti, or **Stage fright!** to draw a harmless forfeit when Penalties are On. Round Complete awards Karaoke Badges (`Showstopper`, `First-Take Pro`, `Crowd Favorite`, `Brave Skipper`, `Unbroken Streak`).

## The Impressionalist mode (Movie Clapperboard & Casting Call Spotlight)

Switch to **The Impressionalist** with 2 to 12 players in Setup or between turns at the table:

- **Star Wheel -> Stage Spotlight -> Movie Clapperboard:** Spin the wheel to cast who steps onto the set, then watch the wheel dock smoothly aside while an interactive Pop-Arcade **Movie Clapperboard** takes center stage. Snap the slate shut (`playClapperSnap()` wooden clack SFX) to reveal a Casting Call Spotlight Card with a real local actor/actress portrait, character, movie or series, iconic line, and Director's delivery cue.
- **100 Cast Cards Across 3 Filterable Packs (`All Casts` = 100):** Filter by `All Casts`, `Hollywood Movies` (40), `TV & Streaming Series` (30, including *The Summer I Turned Pretty*, *Wednesday*, *Stranger Things*, *Bridgerton*, *Euphoria*, *The Bear*, *Squid Game*, *Breaking Bad*, *The Office*, *Friends*, and more), or `Pinoy Cinema & Series` (30 classic & modern Filipino hits). All actor portraits are hosted locally in `public/actors/` with Wikimedia Commons open-license attribution and an automatic Cinema Star Monogram fallback.
- **1 Free Re-cast, YouTube Reference Scene & Optional Director's Twist:** Every player gets **1 free Re-cast** per turn if they do not know the scene, a one-tap **Watch reference scene on YouTube** link, and an optional **Add Director's Twist** modifier (18 comedic acting constraints). Tap **Oscar-worthy!** for Group Vote applause and confetti, or **Cut! (Forfeit)** to draw a harmless forfeit. Round Complete awards Cinema Badges (`Oscar Winner`, `One-Take Wonder`, `Crowd Favorite`, `Brave Skipper`, `Unbroken Streak`).

## How to add questions, penalties, challenges, King dares, Carrot bluffs, Sing decks, or Impressions

`questions.json`, `penalties.json`, `challenges.json`, `kingDares.json`, `carrotBluffs.json`, `singSongs.json`, `singTwists.json`, `impressions.json`, and `wildcards.json` live at the repository root and are automatically served in dev and copied into `dist/` during builds.

- **Questions (`questions.json`):** 1,500 clean prompts (`250` per level) `{ "id": "hs-001", "level": "Ice Breaker" | "Getting Closer" | "Deep Dive" | "Fun & Silly" | "Hot Seat" | "After Hours", "category": "...", "text": "..." }`
- **Penalties (`penalties.json`):** 188 tiered forfeits (`76` physical, `112` spoken; `64` mild, `64` bold, `60` doom; `112` voice & chat-first `remoteFriendly: true` call forfeits across 6 categories) `{ "id": "pen-189", "type": "physical" | "spoken", "tier": "mild" | "bold" | "doom", "category": "...", "remoteFriendly": true, "text": "..." }`
- **Challenges (`challenges.json`):** `{ "id": "ch-025", "category": "Speed Round" | "Storyteller" | "Tabletop Twist" | "Group Play", "text": "..." }`
- **King Dares (`kingDares.json`):** `{ "id": "kd-033", "players": 1 | 2, "category": "Performance" | "Teamwork" | "Speed" | "Silly", "text": "{A} ... {B} ..." }`
- **Carrot Bluffs (`carrotBluffs.json`):** `{ "id": "cb-033", "role": "swapper" | "bluffer", "category": "Interrogation" | "Bluff Tactic", "text": "..." }`
- **Sing Songs (`singSongs.json`):** `{ "id": "ss-105", "title": "...", "artist": "...", "vibe": "Pop Anthems" | "Throwbacks" | "Disney & Movies" | "Karaoke Classics" | "Indie & Alt Pop" | "OPM Hits", "era": "2020s", "youtubeId": "<11-char-YouTube-ID>" }`
- **Sing Twists (`singTwists.json`):** `{ "id": "st-085", "category": "Vocal Style" | "Acting & Stage" | "Crowd Play", "title": "...", "text": "..." }`
- **Impressions (`impressions.json`):** `{ "id": "imp-101", "pack": "Hollywood Movies" | "TV & Streaming Series" | "Pinoy Cinema & Series", "actor": "...", "character": "...", "work": "...", "year": "2022", "line": "...", "deliveryCue": "...", "imagePath": "/actors/...", "imageCredit": "Photo via Wikimedia Commons" }`
- **Wildcards (`wildcards.json`):** `{ "id": "wc-049", "tier": "vip" | "action" | "curse" | "doom", "mechanic": "...", "indexCode": "+4", "title": "...", "subtitle": "...", "ruleText": "...", "curseBanner": null, "questionCount": 4, "penaltyCount": 0, "forceLevel": null, "forceTimerSeconds": null }`

Keep all entries strictly clean (no insults, indecency, discrimination, trauma, health, religion, politics, money, or sexuality) and avoid em dashes.

## Validation, typecheck, and tests

Run all checks after any edit:

```powershell
npm run typecheck
npm test
npm run validate
npm run build
```

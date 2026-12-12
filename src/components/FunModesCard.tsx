import {
  type FunModesConfig,
  type GameMode,
  type PenaltySpice,
  type PlaySetting
} from "../engine/gameEngine";

interface FunModesCardProps {
  gameMode: GameMode;
  funModes: FunModesConfig;
  playerCount: number;
  penaltiesEnabled?: boolean;
  penaltySpice?: PenaltySpice;
  playSetting?: PlaySetting;
  activePenaltyPoolCount?: number;
  onUpdate: (patch: Partial<FunModesConfig>) => void;
  onSelectPenaltySpice?: (spice: PenaltySpice) => void;
  onSelectPlaySetting?: (setting: PlaySetting) => void;
}

export function FunModesCard({
  gameMode,
  funModes,
  playerCount,
  penaltiesEnabled = true,
  penaltySpice = "all",
  playSetting = "in-person",
  activePenaltyPoolCount = 188,
  onUpdate,
  onSelectPenaltySpice,
  onSelectPlaySetting
}: FunModesCardProps) {
  const isTod = gameMode === "truth-or-dare";
  const isKings = gameMode === "kings-game";
  const isCarrot = gameMode === "carrot-in-a-box";
  const isSing = gameMode === "sing-with-a-twist";
  const isImpression = gameMode === "the-impressionalist";
  const isNonDeck = isTod || isKings || isCarrot || isSing || isImpression;

  const toggleItems: Array<{
    key: keyof Pick<FunModesConfig, "wildcards" | "groupVote" | "timer" | "challenges" | "badges">;
    id: string;
    label: string;
    description: string;
    deckOnly: boolean;
  }> = [
    {
      key: "wildcards",
      id: "toggle-mode-wildcards",
      label: "Wildcard slices",
      deckOnly: true,
      description: isKings
        ? "Paused in The King's Game so the wheel holds secret numbers only."
        : isCarrot
          ? "Paused in Carrot in a Box so both wheel rings stay 100% players."
          : isSing
            ? "Paused in Sing with a Twist so the wheel stays 100% singers."
            : isImpression
              ? "Paused in The Impressionalist so the wheel stays 100% players."
              : isTod
              ? "Paused in Truth or Dare so both wheel rings stay 100% players."
              : playerCount < 2
                ? "Adds Gold WILD, Obsidian DOOM & Royal Sapphire JACKPOT slices once 2+ players join (64 cards; Shields & Deflects carry across rounds)."
                : "Adds Gold WILD, Obsidian DOOM & Royal Sapphire JACKPOT slices drawing from 64 UNO, Shield, Curse, Jackpot & Doom cards. Earned Shields & Deflects carry across rounds!"
    },
    {
      key: "groupVote",
      id: "toggle-mode-vote",
      label: "Group vote",
      deckOnly: false,
      description: "After an answer or dare, everyone taps a reaction with a tally reveal."
    },
    {
      key: "timer",
      id: "toggle-mode-timer",
      label: "Timer ring",
      deckOnly: false,
      description: isCarrot
        ? "Carrot in a Box runs its own built-in 15s / 30s / 60s Bluff Clock on every duel."
        : "Optional 30s or 60s countdown ring around prompts and dares. Never auto-skips."
    },
    {
      key: "challenges",
      id: "toggle-mode-challenges",
      label: "Challenge cards",
      deckOnly: true,
      description: isKings
        ? "Paused in The King's Game; use the optional Dare Spark button instead."
        : isCarrot
          ? "Paused in Carrot in a Box; use the optional Grill & Bluff prompt buttons instead."
          : isSing
            ? "Paused in Sing with a Twist; the 2-reel slot machine rolls your twists live."
            : isImpression
              ? "Paused in The Impressionalist; use the optional Director's Twist button on set instead."
              : isTod
              ? "Paused in Truth or Dare since players invent prompts live."
              : "Mixes occasional clean tabletop dares and speed prompts into spins."
    },
    {
      key: "badges",
      id: "toggle-mode-badges",
      label: "Streaks & badges",
      deckOnly: false,
      description: isKings
        ? "Awards Most Called Subject, Fearless Subject, and Crowd Favorite once everyone reigns."
        : isCarrot
          ? "Awards Carrot Hoarder, Master Bluffer, and Human Lie Detector once everyone faces the boxes."
          : isSing
            ? "Awards Showstopper, First-Take Pro, and Crowd Favorite once everyone takes the mic."
            : isImpression
              ? "Awards Oscar Winner, One-Take Wonder, and Crowd Favorite once everyone performs."
              : isTod
              ? "Awards Daredevil, Truth Seeker, Crowd Favorite, and Unbroken Streak at round end."
              : "Awards end-of-round honors based strictly on real turn counts."
    }
  ];

  const activeItems = toggleItems.filter(item => !isNonDeck || !item.deckOnly);
  const activeCount = activeItems.filter(item =>
    isCarrot && item.key === "timer" ? true : funModes[item.key]
  ).length;

  return (
    <div className="fun-modes-block">
      <div className="section-row">
        <h2 className="section-heading">Fun modes</h2>
        <span className="tabular-meta">
          {activeCount}/{activeItems.length} active
        </span>
      </div>

      <div className="fun-modes-list">
        {toggleItems.map(item => {
          const paused = isNonDeck && item.deckOnly;
          const builtIn = isCarrot && item.key === "timer";
          const isOn = builtIn || (!paused && funModes[item.key]);
          return (
            <div key={item.key} className={paused ? "fun-mode-item is-paused" : "fun-mode-item"}>
              <div className="fun-mode-row">
                <div className="fun-mode-copy">
                  <span className="fun-mode-title">{item.label}</span>
                  <span className="fun-mode-desc">{item.description}</span>
                </div>
                <button
                  type="button"
                  id={item.id}
                  className="control-pill fun-mode-toggle"
                  disabled={paused || builtIn}
                  aria-pressed={paused ? undefined : isOn}
                  onClick={() => {
                    if (paused || builtIn) return;
                    onUpdate({ [item.key]: !isOn });
                  }}
                >
                  <span className="btn-label">
                    {paused ? "Deck only" : builtIn ? "Built-in" : isOn ? "On" : "Off"}
                  </span>
                </button>
              </div>

              {item.key === "wildcards" && isOn && !paused ? (
                <div className="timer-duration-row" role="group" aria-label="Wildcard chaos intensity">
                  <span className="small-caps-label">Wild, Jackpot &amp; Doom density</span>
                  <div className="timer-duration-pills">
                    {(
                      [
                        { value: "standard", label: "Standard" },
                        { value: "chaos", label: "UNO Chaos" }
                      ] as const
                    ).map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        id={`btn-wildcard-intensity-${opt.value}`}
                        className="control-pill"
                        aria-pressed={funModes.wildcardIntensity === opt.value}
                        onClick={() => onUpdate({ wildcardIntensity: opt.value })}
                      >
                        <span className="btn-label">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {item.key === "timer" && isOn && !builtIn ? (
                <div className="timer-duration-row" role="group" aria-label="Timer duration">
                  <span className="small-caps-label">Countdown length</span>
                  <div className="timer-duration-pills">
                    {([30, 60] as const).map(secs => (
                      <button
                        key={secs}
                        type="button"
                        id={`btn-timer-${secs}`}
                        className="control-pill"
                        aria-pressed={funModes.timerSeconds === secs}
                        onClick={() => onUpdate({ timerSeconds: secs })}
                      >
                        <span className="btn-label">{secs}s</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        {onSelectPlaySetting ? (
          <div id="play-setting-panel" className="fun-mode-item">
            <div className="fun-mode-row">
              <div className="fun-mode-copy">
                <span className="fun-mode-title">Play setting</span>
                <span className="fun-mode-desc">
                  {playSetting === "remote"
                    ? "Voice & chat-first (cameras optional). Filters out room-only forfeits, curses, and challenges for calls."
                    : "Full living-room deck including physical stunts, room mimes, and spoken forfeits."}
                </span>
              </div>
              <span className="tabular-meta">
                {playSetting === "remote" ? "Voice & chat" : "In-person"}
              </span>
            </div>

            <div className="timer-duration-row" role="group" aria-label="Play setting">
              <span className="small-caps-label">Where you are playing</span>
              <div className="timer-duration-pills">
                {(
                  [
                    { value: "in-person", label: "In-person" },
                    { value: "remote", label: "Remote call" }
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    id={`btn-play-setting-${opt.value}`}
                    className="control-pill"
                    aria-pressed={playSetting === opt.value}
                    onClick={() => onSelectPlaySetting(opt.value)}
                  >
                    <span className="btn-label">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {penaltiesEnabled && onSelectPenaltySpice ? (
          <div id="forfeit-spice-panel" className="fun-mode-item">
            <div className="fun-mode-row">
              <div className="fun-mode-copy">
                <span className="fun-mode-title">Forfeit spice</span>
                <span className="fun-mode-desc">
                  {penaltySpice === "mild"
                    ? "Keeps every skip and Card of Doom inside cozy, low-pressure Mild forfeits."
                    : penaltySpice === "bold-doom"
                      ? "Turns up the comedy with Bold & Doom-Grade theatrical forfeits only."
                      : "Skips draw Mild & Bold forfeits while Cards of Doom automatically trigger Doom-Grade showstoppers."}
                </span>
              </div>
              <span className="tabular-meta">
                {activePenaltyPoolCount} {playSetting === "remote" ? "call forfeits" : "forfeits"}
              </span>
            </div>

            <div className="timer-duration-row" role="group" aria-label="Forfeit spice level">
              <span className="small-caps-label">Penalty intensity</span>
              <div className="timer-duration-pills">
                {(
                  [
                    { value: "all", label: "All tiers" },
                    { value: "mild", label: "Mild only" },
                    { value: "bold-doom", label: "Bold & Doom" }
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    id={`btn-penalty-spice-${opt.value}`}
                    className="control-pill"
                    aria-pressed={penaltySpice === opt.value}
                    onClick={() => onSelectPenaltySpice(opt.value)}
                  >
                    <span className="btn-label">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

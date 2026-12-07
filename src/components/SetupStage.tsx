import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  GENDERS,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  type FunModesConfig,
  type GameMode,
  type IntensityLevel,
  type LevelSummary,
  type Player,
  type WheelSlice
} from "../engine/gameEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION } from "../motion/presets";
import { FunModesCard } from "./FunModesCard";
import { SpinWheel } from "./SpinWheel";

interface SetupStageProps {
  gameMode: GameMode;
  players: readonly Player[];
  wheelSlices: readonly WheelSlice[];
  askerSlices: readonly WheelSlice[];
  levels: readonly LevelSummary[];
  funModes: FunModesConfig;
  canStart: boolean;
  onSelectGameMode: (mode: GameMode) => void;
  onAddPlayer: (name: string, gender: string) => { ok: boolean; error: string };
  onRemovePlayer: (playerId: string) => void;
  onSelectLevel: (level: IntensityLevel) => void;
  onUpdateFunModes: (patch: Partial<FunModesConfig>) => void;
  onStartGame: () => void;
}

function formatGenderCue(gender: Player["gender"]): string {
  if (gender === "Female") return "she/her";
  if (gender === "Male") return "he/him";
  if (gender === "Non-binary") return "they/them";
  return "";
}

export function SetupStage({
  gameMode,
  players,
  wheelSlices,
  askerSlices,
  levels,
  funModes,
  canStart,
  onSelectGameMode,
  onAddPlayer,
  onRemovePlayer,
  onSelectLevel,
  onUpdateFunModes,
  onStartGame
}: SetupStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTod = gameMode === "truth-or-dare";
  const [nameInput, setNameInput] = useState("");
  const [genderInput, setGenderInput] = useState<string>(GENDERS[0]);
  const [formError, setFormError] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isValidEntry, setIsValidEntry] = useState(false);
  const [errorShiftKey, setErrorShiftKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isFloated = isFocused || nameInput.length > 0;
  const wildcardCount = wheelSlices.filter(s => s.kind === "wildcard").length;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const res = onAddPlayer(nameInput, genderInput);
    if (!res.ok) {
      setFormError(res.error);
      setIsValidEntry(false);
      setErrorShiftKey(k => k + 1);
      inputRef.current?.focus();
      return;
    }
    setFormError("");
    setIsValidEntry(true);
    setNameInput("");
    inputRef.current?.focus();
  };

  const staggerEnter = (delaySec: number) =>
    prefersReducedMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: REDUCED_OPACITY_TRANSITION
        }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay: delaySec, ease: EASE_EDITORIAL }
        };

  return (
    <motion.section
      id="view-setup"
      className="setup-split"
      aria-labelledby="setup-heading"
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
      transition={
        prefersReducedMotion
          ? REDUCED_OPACITY_TRANSITION
          : { duration: 0.7, ease: EASE_EDITORIAL }
      }
    >
      <div className="setup-left">
        <motion.div {...staggerEnter(0)}>
          <h1 id="setup-heading" className="editorial-heading">
            Gather your <em>table</em> around the wheel
          </h1>
          <motion.div
            className="brass-rule"
            initial={prefersReducedMotion ? { scaleX: 1, opacity: 0 } : { scaleX: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.9, delay: 0.25, ease: EASE_EDITORIAL }
            }
          />
        </motion.div>

        <motion.p className="stage-subtitle" {...staggerEnter(0.15)}>
          Add 2 to 12 friends, watch the tonal wheel divide as players join, and tune your table
          modes.
        </motion.p>

        <motion.div className="card card-setup" {...staggerEnter(0.3)}>
          <div className="levels-block">
            <h2 className="section-heading">Game mode</h2>
            <p className="section-hint">
              Choose a curated question deck or spin the twin wheel for live Truth or Dare.
            </p>
            <div id="setup-mode-grid" className="mode-grid" role="group" aria-label="Game mode">
              {(
                [
                  {
                    id: "btn-mode-deck",
                    mode: "question-deck" as const,
                    title: "Question Deck",
                    meta: "500 prompts across 4 levels"
                  },
                  {
                    id: "btn-mode-tod",
                    mode: "truth-or-dare" as const,
                    title: "Truth or Dare",
                    meta: "Twin wheel pairs Asker & Answerer"
                  }
                ] as const
              ).map(option => {
                const isActive = gameMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    id={option.id}
                    className="level-tab"
                    aria-pressed={isActive}
                    onClick={() => onSelectGameMode(option.mode)}
                  >
                    {isActive ? (
                      <svg
                        className="level-brass-svg"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <motion.rect
                          x="1"
                          y="1"
                          width="98"
                          height="98"
                          rx="2"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={
                            prefersReducedMotion
                              ? REDUCED_OPACITY_TRANSITION
                              : { duration: 0.6, ease: EASE_EDITORIAL }
                          }
                        />
                      </svg>
                    ) : null}
                    <span className="level-tab-title">{option.title}</span>
                    <span className="level-tab-count">{option.meta}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form id="player-form" className="player-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <motion.div
                key={`field-shift-${errorShiftKey}`}
                className={[
                  "float-field",
                  isFloated ? "is-floated" : "",
                  isFocused ? "is-focused" : "",
                  isValidEntry && !formError ? "is-valid" : "",
                  formError ? "is-error" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                animate={
                  errorShiftKey > 0 && formError && !prefersReducedMotion
                    ? { x: [0, -5, 4, -2, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              >
                <label htmlFor="player-name-input" className="float-label">
                  Player name
                </label>
                <span id="name-counter" className="float-counter" aria-live="off">
                  {nameInput.length}/{MAX_NAME_LENGTH}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  id="player-name-input"
                  className="line-input"
                  name="playerName"
                  maxLength={MAX_NAME_LENGTH}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={isFocused ? "Maya, Leo, Sam…" : ""}
                  value={nameInput}
                  aria-invalid={formError ? "true" : undefined}
                  aria-describedby={formError ? "form-error" : undefined}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onChange={e => {
                    setNameInput(e.target.value);
                    if (formError) setFormError("");
                    if (isValidEntry) setIsValidEntry(false);
                  }}
                />
                <span className="brass-underline" aria-hidden="true" />
              </motion.div>

              <div className="float-field is-floated">
                <label htmlFor="player-gender-select" className="float-label">
                  Pronoun cue (optional)
                </label>
                <select
                  id="player-gender-select"
                  className="line-select"
                  name="playerGender"
                  value={genderInput}
                  onChange={e => setGenderInput(e.target.value)}
                >
                  <option value="Prefer not to say">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>

              <div>
                <button type="submit" id="btn-add-player" className="btn btn-secondary btn-block">
                  <span className="btn-label">Add player</span>
                </button>
              </div>
            </div>

            <AnimatePresence>
              {formError ? (
                <motion.p
                  id="form-error"
                  className="inline-error"
                  role="alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={
                    prefersReducedMotion
                      ? REDUCED_OPACITY_TRANSITION
                      : { duration: 0.4, ease: EASE_EDITORIAL }
                  }
                >
                  {formError}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </form>

          <div className="roster-block">
            <div className="section-row">
              <h2 className="section-heading">
                Players (<span id="player-count">{players.length}</span>/{MAX_PLAYERS})
              </h2>
            </div>

            {players.length < 2 ? (
              <p id="empty-roster-banner" className="empty-banner">
                {players.length === 0
                  ? "No players ready yet. Add at least 2 players above to unlock the wheel."
                  : "1 player added. Add 1 more friend to unlock the wheel."}
              </p>
            ) : null}

            <ul id="setup-roster-list" className="chip-list" aria-label="Player roster">
              <AnimatePresence initial={false}>
                {players.map(player => {
                  const tag = formatGenderCue(player.gender);
                  return (
                    <motion.li
                      key={player.id}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0, transition: REDUCED_OPACITY_TRANSITION }
                          : { opacity: 0, x: 10, transition: { duration: 0.5, ease: EASE_EDITORIAL } }
                      }
                      transition={
                        prefersReducedMotion
                          ? REDUCED_OPACITY_TRANSITION
                          : {
                              duration: 0.7,
                              ease: EASE_EDITORIAL,
                              layout: { duration: 0.5, ease: EASE_EDITORIAL }
                            }
                      }
                      className="player-chip"
                    >
                      <span className="chip-name">{player.name}</span>
                      {tag ? <span className="chip-meta">({tag})</span> : null}
                      <button
                        type="button"
                        className="chip-remove"
                        aria-label={`Remove ${player.name}`}
                        onClick={() => {
                          setFormError("");
                          onRemovePlayer(player.id);
                        }}
                      >
                        ×
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>

          {isTod ? (
            <div id="tod-rules-card" className="tod-rules-card">
              <div className="section-row">
                <h2 className="section-heading">Truth or Dare rules</h2>
                <span className="tabular-meta">No deck used</span>
              </div>
              <p className="section-hint">
                One spin turns two opposite-spinning rings: the inner ring chooses Who Asks and the
                outer ring chooses Who Answers. The Answerer picks Truth or Dare live, or takes a
                harmless forfeit if they refuse.
              </p>
            </div>
          ) : (
            <div className="levels-block">
              <h2 className="section-heading">Intensity level</h2>
              <p className="section-hint">
                Each level holds 4 categories and never repeats until finished.
              </p>
              <div id="setup-level-grid" className="level-grid" role="group" aria-label="Intensity levels">
                {levels.map(item => (
                  <button
                    key={item.level}
                    type="button"
                    className="level-tab"
                    aria-pressed={item.active}
                    onClick={() => onSelectLevel(item.level)}
                  >
                    {item.active ? (
                      <svg className="level-brass-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <motion.rect
                          x="1"
                          y="1"
                          width="98"
                          height="98"
                          rx="2"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2"
                          vectorEffect="non-scaling-stroke"
                          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={
                            prefersReducedMotion
                              ? REDUCED_OPACITY_TRANSITION
                              : { duration: 0.6, ease: EASE_EDITORIAL }
                          }
                        />
                      </svg>
                    ) : null}
                    <span className="level-tab-title">{item.level}</span>
                    <span className="level-tab-count">{item.remaining} questions</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <FunModesCard
            gameMode={gameMode}
            funModes={funModes}
            playerCount={players.length}
            onUpdate={onUpdateFunModes}
          />

          <div>
            <button
              type="button"
              id="btn-start-game"
              className="btn btn-primary btn-block"
              disabled={!canStart}
              onClick={onStartGame}
            >
              <span className="btn-label">
                {canStart
                  ? isTod
                    ? `Start Truth or Dare with ${players.length} players`
                    : `Start game with ${players.length} players`
                  : "Start game (need 2+ players)"}
              </span>
            </button>
          </div>
        </motion.div>
      </div>

      <motion.aside
        className="showcase-panel"
        aria-label="Live wheel preview"
        {...staggerEnter(0.45)}
      >
        <div className="showcase-header">
          <span className="small-caps-label">
            {isTod ? "Live twin-wheel preview" : "Live table preview"}
          </span>
          <span className="showcase-counter">
            {String(players.length).padStart(2, "0")}/{MAX_PLAYERS}
          </span>
        </div>

        <SpinWheel
          slices={wheelSlices}
          playerCount={players.length}
          activePlayerId={null}
          dualRing={isTod}
          innerSlices={askerSlices}
          targetRotation={0}
          innerTargetRotation={0}
          spinNonce={0}
          isSpinning={false}
          interactive={false}
          compact
          brassPointer={false}
        />

        <p className="showcase-caption">
          {isTod
            ? players.length < 2
              ? "Outer ring chooses Who Answers and inner ring chooses Who Asks. Add 2+ friends to spin."
              : `${players.length} friends fill both rings. Every spin pairs two distinct players.`
            : players.length < 2
              ? "Each friend you add claims an equal tonal slice on the wheel."
              : wildcardCount > 0
                ? `${players.length} equal player slices plus ${wildcardCount} Brass wildcard slice${wildcardCount > 1 ? "s" : ""}.`
                : `${players.length} equal slices ready. Start whenever your table is set.`}
        </p>
      </motion.aside>
    </motion.section>
  );
}

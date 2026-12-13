import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  GENDERS,
  IMPRESSION_PACKS,
  MAX_CUSTOM_SONGS,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  MAX_SONG_TITLE_LENGTH,
  SING_VIBES,
  type CarrotTimerSeconds,
  type FunModesConfig,
  type GameMode,
  type GenderOption,
  type ImpressionPack,
  type IntensityLevel,
  type LevelSummary,
  type PenaltySpice,
  type PlaySetting,
  type Player,
  type SingSongItem,
  type SingVibe,
  type WheelSlice
} from "../engine/gameEngine";
import type {
  RoomConnectionStatus,
  RoomPresenceMember,
  RoomTransportKind
} from "../multiplayer/roomTypes";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { FunModesCard } from "./FunModesCard";
import { RoomLobbyCard, type SessionLobbyTab } from "./RoomLobbyCard";
import { SLICE_STYLE_MAP, SpinWheel } from "./SpinWheel";

interface SetupStageProps {
  gameMode: GameMode;
  players: readonly Player[];
  wheelSlices: readonly WheelSlice[];
  askerSlices: readonly WheelSlice[];
  levels: readonly LevelSummary[];
  funModes: FunModesConfig;
  penaltiesEnabled: boolean;
  penaltySpice: PenaltySpice;
  playSetting: PlaySetting;
  activePenaltyPoolCount: number;
  carrotTimerSeconds: CarrotTimerSeconds;
  selectedSingVibe: SingVibe;
  customSongs: readonly SingSongItem[];
  activeSongPoolCount: number;
  selectedImpressionPack: ImpressionPack;
  activeImpressionPoolCount: number;
  canStart: boolean;
  minPlayersRequired: number;
  isInRoom?: boolean;
  roomCode?: string | null;
  pendingInviteCode?: string | null;
  roomConnectionStatus?: RoomConnectionStatus;
  roomConnectionError?: string;
  roomTransport?: RoomTransportKind | null;
  isRoomHost?: boolean;
  myClientId?: string;
  myDisplayName?: string;
  isSpectator?: boolean;
  roomMembers?: readonly RoomPresenceMember[];
  hostClientId?: string | null;
  onCreateRoom?: (name: string, gender: GenderOption) => { ok: boolean; error: string };
  onJoinRoom?: (
    roomCode: string,
    name: string,
    gender: GenderOption,
    asSpectator: boolean
  ) => { ok: boolean; error: string };
  onLeaveRoom?: () => void;
  onToggleSpectator?: (asSpectator: boolean) => void;
  onSelectGameMode: (mode: GameMode) => void;
  onAddPlayer: (name: string, gender: string) => { ok: boolean; error: string };
  onRemovePlayer: (playerId: string) => void;
  onSelectLevel: (level: IntensityLevel) => void;
  onUpdateFunModes: (patch: Partial<FunModesConfig>) => void;
  onSelectPenaltySpice: (spice: PenaltySpice) => void;
  onSelectPlaySetting: (setting: PlaySetting) => void;
  onSetCarrotTimerSeconds: (seconds: CarrotTimerSeconds) => void;
  onSelectSingVibe: (vibe: SingVibe) => void;
  onSelectImpressionPack: (pack: ImpressionPack) => void;
  onAddCustomSong: (
    title: string,
    artist: string,
    youtubeInput: string
  ) => { ok: boolean; error: string };
  onRemoveCustomSong: (songId: string) => void;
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
  penaltiesEnabled,
  penaltySpice,
  playSetting,
  activePenaltyPoolCount,
  carrotTimerSeconds,
  selectedSingVibe,
  customSongs,
  activeSongPoolCount,
  selectedImpressionPack,
  activeImpressionPoolCount,
  canStart,
  minPlayersRequired,
  isInRoom = false,
  roomCode = null,
  pendingInviteCode = null,
  roomConnectionStatus = "disconnected",
  roomConnectionError = "",
  roomTransport = null,
  isRoomHost = true,
  myClientId = "",
  myDisplayName = "",
  isSpectator = false,
  roomMembers = [],
  hostClientId = null,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onToggleSpectator,
  onSelectGameMode,
  onAddPlayer,
  onRemovePlayer,
  onSelectLevel,
  onUpdateFunModes,
  onSelectPenaltySpice,
  onSelectPlaySetting,
  onSetCarrotTimerSeconds,
  onSelectSingVibe,
  onSelectImpressionPack,
  onAddCustomSong,
  onRemoveCustomSong,
  onStartGame
}: SetupStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTod = gameMode === "truth-or-dare";
  const isKings = gameMode === "kings-game";
  const isCarrot = gameMode === "carrot-in-a-box";
  const isSing = gameMode === "sing-with-a-twist";
  const isImpression = gameMode === "the-impressionalist";
  const isDualRing = isTod || isCarrot;
  const [sessionTab, setSessionTab] = useState<SessionLobbyTab>(() =>
    pendingInviteCode ? "join" : "local"
  );
  const hideLocalPlayerForm = isInRoom || sessionTab !== "local";
  const hideUnconnectedRoster = !isInRoom && sessionTab !== "local";
  const [nameInput, setNameInput] = useState("");
  const [genderInput, setGenderInput] = useState<string>(GENDERS[0]);
  const [formError, setFormError] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isValidEntry, setIsValidEntry] = useState(false);
  const [errorShiftKey, setErrorShiftKey] = useState(0);
  const [customSongTitle, setCustomSongTitle] = useState("");
  const [customSongArtist, setCustomSongArtist] = useState("");
  const [customSongYoutube, setCustomSongYoutube] = useState("");
  const [customSongError, setCustomSongError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddSong = (event: FormEvent) => {
    event.preventDefault();
    const res = onAddCustomSong(customSongTitle, customSongArtist, customSongYoutube);
    if (!res.ok) {
      setCustomSongError(res.error);
      return;
    }
    setCustomSongError("");
    setCustomSongTitle("");
    setCustomSongArtist("");
    setCustomSongYoutube("");
  };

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
          initial: { opacity: 0, y: 16, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { ...SPRING_SNAPPY, delay: delaySec }
        };

  return (
    <motion.section
      id="view-setup"
      className="setup-split"
      aria-labelledby="setup-heading"
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
      transition={
        prefersReducedMotion
          ? REDUCED_OPACITY_TRANSITION
          : { duration: 0.35, ease: EASE_EDITORIAL }
      }
    >
      <div className="setup-left">
        <motion.div {...staggerEnter(0)}>
          <h1 id="setup-heading" className="editorial-heading">
            Gather your <span className="heading-pop">crew</span> around the wheel
          </h1>
          <motion.div
            className="brass-rule"
            initial={prefersReducedMotion ? { scaleX: 1, opacity: 0 } : { scaleX: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.55, delay: 0.1, ease: EASE_EDITORIAL }
            }
          />
        </motion.div>

        <motion.p className="stage-subtitle" {...staggerEnter(0.08)}>
          Add 2 to 12 friends, watch the carnival wheel split live, and pick your game night rules.
        </motion.p>

        <motion.div className="card card-setup" {...staggerEnter(0.14)}>
          {onCreateRoom && onJoinRoom && onLeaveRoom && onToggleSpectator ? (
            <RoomLobbyCard
              sessionTab={sessionTab}
              onSessionTabChange={setSessionTab}
              isInRoom={isInRoom}
              roomCode={roomCode}
              pendingInviteCode={pendingInviteCode}
              connectionStatus={roomConnectionStatus}
              connectionError={roomConnectionError}
              transport={roomTransport}
              isHost={isRoomHost}
              myClientId={myClientId}
              myName={myDisplayName}
              isSpectator={isSpectator}
              members={roomMembers}
              hostClientId={hostClientId}
              onCreateRoom={onCreateRoom}
              onJoinRoom={onJoinRoom}
              onLeaveRoom={onLeaveRoom}
              onToggleSpectator={onToggleSpectator}
            />
          ) : null}

          <div className={isInRoom && !isRoomHost ? "setup-guest-readonly" : undefined}>
          <div className="levels-block">
            <h2 className="section-heading">Game mode</h2>
            <p className="section-hint">
              Pick curated questions, live Truth or Dare, King's Game, Carrot in a Box, Sing with a
              Twist karaoke, or The Impressionalist cinema challenge.
            </p>
            <div id="setup-mode-grid" className="mode-grid" role="group" aria-label="Game mode">
              {(
                [
                  {
                    id: "btn-mode-deck",
                    mode: "question-deck" as const,
                    title: "Question Deck",
                    meta: "1,500 prompts across 6 levels"
                  },
                  {
                    id: "btn-mode-tod",
                    mode: "truth-or-dare" as const,
                    title: "Truth or Dare",
                    meta: "Twin wheel pairs Asker & Answerer"
                  },
                  {
                    id: "btn-mode-kings",
                    mode: "kings-game" as const,
                    title: "King's Game",
                    meta: "Secret numbers & royal dares (3+)"
                  },
                  {
                    id: "btn-mode-carrot",
                    mode: "carrot-in-a-box" as const,
                    title: "Carrot in a Box",
                    meta: "3D boxes, Bluff Clock & swap"
                  },
                  {
                    id: "btn-mode-sing",
                    mode: "sing-with-a-twist" as const,
                    title: "Sing with a Twist",
                    meta: "2-reel arcade slot rolls Song + wild Twist"
                  },
                  {
                    id: "btn-mode-impressionalist",
                    mode: "the-impressionalist" as const,
                    title: "The Impressionalist",
                    meta: "100 iconic movie & series roles"
                  }
                ] as const
              ).map(option => {
                const isActive = gameMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    id={option.id}
                    className="level-tab mode-tab"
                    data-mode={option.mode}
                    aria-pressed={isActive}
                    onClick={() => onSelectGameMode(option.mode)}
                  >
                    <span className="level-tab-title">{option.title}</span>
                    <span className="level-tab-count">{option.meta}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {!hideLocalPlayerForm ? (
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
          ) : null}

          {!hideUnconnectedRoster ? (
          <div className="roster-block">
            <div className="section-row">
              <h2 className="section-heading">
                Players (<span id="player-count">{players.length}</span>/{MAX_PLAYERS})
              </h2>
            </div>

            {players.length < minPlayersRequired ? (
              <p id="empty-roster-banner" className="empty-banner">
                {isInRoom
                  ? `Waiting for ${minPlayersRequired - players.length} more ${minPlayersRequired - players.length === 1 ? "friend" : "friends"} to join the room to unlock ${isKings ? "The King's Game" : "the wheel"}.`
                  : players.length === 0
                    ? `No players ready yet. Add at least ${minPlayersRequired} players above to unlock ${isKings ? "The King's Game" : "the wheel"}.`
                    : `${players.length} ${players.length === 1 ? "player" : "players"} added. Add ${minPlayersRequired - players.length} more ${minPlayersRequired - players.length === 1 ? "friend" : "friends"} to unlock ${isKings ? "The King's Game" : "the wheel"}.`}
              </p>
            ) : null}

            <ul id="setup-roster-list" className="chip-list" aria-label="Player roster">
              <AnimatePresence initial={false}>
                {players.map(player => {
                  const tag = formatGenderCue(player.gender);
                  const matchingSlice = wheelSlices.find(s => s.playerId === player.id);
                  const dotFill = matchingSlice
                    ? SLICE_STYLE_MAP[matchingSlice.colorKey].fill
                    : "var(--accent)";
                  return (
                    <motion.li
                      key={player.id}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0, transition: REDUCED_OPACITY_TRANSITION }
                          : { opacity: 0, scale: 0.85, transition: { duration: 0.22 } }
                      }
                      transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
                      className="player-chip"
                    >
                      <span
                        className="chip-slice-dot"
                        style={{ backgroundColor: dotFill }}
                        aria-hidden="true"
                      />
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
          ) : null}

          {isKings ? (
            <div id="kings-rules-card" className="tod-rules-card is-kings">
              <div className="section-row">
                <h2 className="section-heading">How The King's Game plays</h2>
                <span className="tabular-meta">3+ players · Secret slips</span>
              </div>
              <p className="section-hint">
                Pass the device to draw face-down slips privately (1 King + secret numbers #1 to
                #N-1). The King calls numbers manually or spins the Secret Numbers Wheel, speaks a
                dare aloud, then flips open who holds those numbers!
              </p>
            </div>
          ) : isCarrot ? (
            <div id="carrot-rules-card" className="tod-rules-card is-carrot">
              <div className="section-row">
                <h2 className="section-heading">How Carrot in a Box plays</h2>
                <span className="tabular-meta">2+ players · Timed bluff</span>
              </div>
              <p className="section-hint">
                One twin-wheel spin pairs a Bluffer (inner ring) and a Swapper (outer ring). Only
                the Bluffer peeks inside Box A, then the Bluff Clock starts. Swap sealed boxes back
                and forth until 0s, then open the locked boxes to discover who holds the carrot!
              </p>
              <div className="timer-duration-row" role="group" aria-label="Bluff Clock duration">
                <span className="small-caps-label">Bluff Clock</span>
                <div className="timer-duration-pills">
                  {([15, 30, 60] as const).map(secs => (
                    <button
                      key={secs}
                      type="button"
                      id={`btn-setup-carrot-clock-${secs}`}
                      className="control-pill"
                      aria-pressed={carrotTimerSeconds === secs}
                      onClick={() => onSetCarrotTimerSeconds(secs)}
                    >
                      <span className="btn-label">{secs}s</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : isSing ? (
            <div id="sing-setup-card" className="tod-rules-card is-sing">
              <div className="section-row">
                <h2 className="section-heading">How Sing with a Twist plays</h2>
                <span className="tabular-meta">{activeSongPoolCount} songs in reel</span>
              </div>
              <p className="section-hint">
                Spin the wheel to choose who takes the mic, then pull the 2-reel arcade slot lever
                to roll a Song and a wild performance Twist. Every singer gets 1 free Song Re-roll
                (Twist stays locked!).
              </p>

              <div className="sing-vibe-block">
                <span className="small-caps-label">Song vibe filter</span>
                <div className="sing-vibe-pills" role="group" aria-label="Song vibe filter">
                  {SING_VIBES.map(vibe => (
                    <button
                      key={vibe}
                      type="button"
                      id={`btn-sing-vibe-${vibe.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      className="control-pill"
                      aria-pressed={selectedSingVibe === vibe}
                      onClick={() => onSelectSingVibe(vibe)}
                    >
                      <span className="btn-label">{vibe}</span>
                    </button>
                  ))}
                </div>
              </div>

              <form className="custom-song-form" onSubmit={handleAddSong} noValidate>
                <span className="small-caps-label">
                  Add custom songs ({customSongs.length}/{MAX_CUSTOM_SONGS})
                </span>
                <div className="custom-song-inputs">
                  <input
                    type="text"
                    id="custom-song-title"
                    className="compact-input"
                    maxLength={MAX_SONG_TITLE_LENGTH}
                    placeholder="Song title (e.g. Tala)"
                    aria-label="Custom song title"
                    value={customSongTitle}
                    onChange={e => {
                      setCustomSongTitle(e.target.value);
                      if (customSongError) setCustomSongError("");
                    }}
                  />
                  <input
                    type="text"
                    id="custom-song-artist"
                    className="compact-input"
                    maxLength={32}
                    placeholder="Artist (optional)"
                    aria-label="Custom song artist"
                    value={customSongArtist}
                    onChange={e => setCustomSongArtist(e.target.value)}
                  />
                </div>
                <div className="custom-song-youtube-row">
                  <input
                    type="url"
                    id="custom-song-youtube"
                    className="compact-input"
                    placeholder="YouTube karaoke URL or video ID (optional)"
                    aria-label="Custom song YouTube karaoke URL"
                    value={customSongYoutube}
                    onChange={e => {
                      setCustomSongYoutube(e.target.value);
                      if (customSongError) setCustomSongError("");
                    }}
                  />
                  <button
                    type="submit"
                    id="btn-add-custom-song"
                    className="control-pill"
                    disabled={customSongs.length >= MAX_CUSTOM_SONGS}
                  >
                    <span className="btn-label">Add song</span>
                  </button>
                </div>
                {customSongError ? (
                  <p className="inline-error" role="alert">
                    {customSongError}
                  </p>
                ) : null}
              </form>

              {customSongs.length > 0 ? (
                <ul className="chip-list custom-song-chips" aria-label="Custom songs added">
                  {customSongs.map(song => (
                    <li key={song.id} className="player-chip">
                      <span className="chip-name">{song.title}</span>
                      {song.artist !== "House Pick" ? (
                        <span className="chip-meta">({song.artist})</span>
                      ) : null}
                      {song.youtubeId ? (
                        <span className="chip-meta chip-meta-video">Video linked</span>
                      ) : null}
                      <button
                        type="button"
                        className="chip-remove"
                        aria-label={`Remove ${song.title}`}
                        onClick={() => onRemoveCustomSong(song.id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : isImpression ? (
            <div id="impression-setup-card" className="tod-rules-card is-impressionalist">
              <div className="section-row">
                <h2 className="section-heading">How The Impressionalist plays</h2>
                <span className="tabular-meta">{activeImpressionPoolCount} roles in deck</span>
              </div>
              <p className="section-hint">
                Spin the wheel to cast who steps onto the set, snap open the Movie Clapperboard to
                reveal a real actor portrait and iconic movie or series line, and deliver your best
                impression! Every star gets 1 free Re-cast plus an optional Director's Twist.
              </p>

              <div className="sing-vibe-block">
                <span className="small-caps-label">Casting pack filter</span>
                <div
                  className="impression-pack-pills"
                  role="group"
                  aria-label="Casting pack filter"
                >
                  {IMPRESSION_PACKS.map(pack => (
                    <button
                      key={pack}
                      type="button"
                      id={`btn-impression-pack-${pack.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      className="control-pill"
                      aria-pressed={selectedImpressionPack === pack}
                      onClick={() => onSelectImpressionPack(pack)}
                    >
                      <span className="btn-label">{pack}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : isTod ? (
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
                    data-level={item.level}
                    aria-pressed={item.active}
                    onClick={() => onSelectLevel(item.level)}
                  >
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
            penaltiesEnabled={penaltiesEnabled}
            penaltySpice={penaltySpice}
            playSetting={playSetting}
            activePenaltyPoolCount={activePenaltyPoolCount}
            onUpdate={onUpdateFunModes}
            onSelectPenaltySpice={onSelectPenaltySpice}
            onSelectPlaySetting={onSelectPlaySetting}
          />

          <div>
            <button
              type="button"
              id="btn-start-game"
              className="btn btn-primary btn-block"
              disabled={!canStart || (isInRoom && !isRoomHost)}
              onClick={onStartGame}
            >
              <span className="btn-label">
                {isInRoom && !isRoomHost
                  ? "Waiting for Host to start the game..."
                  : canStart
                  ? isKings
                    ? `Start King's Game with ${players.length} players`
                    : isCarrot
                      ? `Start Carrot in a Box with ${players.length} players`
                      : isSing
                        ? `Start Sing with a Twist with ${players.length} players`
                        : isImpression
                          ? `Start The Impressionalist with ${players.length} players`
                          : isTod
                            ? `Start Truth or Dare with ${players.length} players`
                            : `Start game with ${players.length} players`
                  : isKings
                    ? "Start King's Game (need 3+ players)"
                    : "Start game (need 2+ players)"}
              </span>
            </button>
          </div>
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
            {isKings
              ? "Secret numbers wheel preview"
              : isCarrot
                ? "Bluffer vs. Swapper twin wheel"
                : isSing
                  ? "Singer wheel preview"
                  : isImpression
                    ? "Star spotlight wheel preview"
                    : isTod
                      ? "Live twin-wheel preview"
                      : "Live table preview"}
          </span>
          <span className="showcase-counter">
            {String(players.length).padStart(2, "0")}/{MAX_PLAYERS}
          </span>
        </div>

        <SpinWheel
          slices={wheelSlices}
          playerCount={players.length}
          activePlayerId={null}
          dualRing={isDualRing}
          outerRingLabel={isCarrot ? "Outer: Swapper" : "Outer: Answers"}
          innerRingLabel={isCarrot ? "Inner: Bluffer" : "Inner: Asks"}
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
          {isKings
            ? players.length < 3
              ? "Add 3+ friends to preview the Secret Numbers Wheel (#1 to #N-1) for the King's Decree."
              : `1 King + secret numbers #1 through #${players.length - 1}. Spin during decrees to call mystery subjects.`
            : isCarrot
              ? players.length < 2
                ? "Inner ring chooses the Bluffer (peeks first) and outer ring chooses the Swapper (Keep or Swap). Add 2+ friends."
                : `${players.length} friends fill both rings. Every spin deals a fresh 50/50 Carrot duel.`
              : isSing
                ? players.length < 2
                  ? "Add 2+ friends to spin for who grabs the mic before pulling the Song + Twist slot lever."
                  : `${players.length} singers ready. Spin picks the mic, then the 2-reel arcade slot rolls Song + Twist.`
                : isImpression
                  ? players.length < 2
                    ? "Add 2+ friends to spin for who steps onto the set and snaps open the Movie Clapperboard."
                    : `${players.length} stars ready. Spin picks the actor, then the Clapperboard reveals an iconic movie or series line.`
                  : isTod
              ? players.length < 2
                ? "Outer ring chooses Who Answers and inner ring chooses Who Asks. Add 2+ friends to spin."
                : `${players.length} friends fill both rings. Every spin pairs two distinct players.`
              : players.length < 2
                ? "Each friend you add claims an equal slice on the wheel."
                : wildcardCount > 0
                  ? `${players.length} equal player slices plus ${wildcardCount} WILD, DOOM & JACKPOT slice${wildcardCount > 1 ? "s" : ""}.`
                  : `${players.length} equal slices ready. Start whenever your table is set.`}
        </p>
      </motion.aside>
    </motion.section>
  );
}

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type {
  CarrotBoxOwner,
  CarrotBoxState,
  CarrotTimerSeconds,
  ChallengeItem,
  FunModesConfig,
  GameMode,
  ImpressionPack,
  ImpressionState,
  IntensityLevel,
  KingsGameState,
  LevelSummary,
  PenaltyItem,
  PlaySetting,
  Player,
  PronounSet,
  QuestionItem,
  SingSongItem,
  SingTwistItem,
  SingTwistState,
  SingVibe,
  TruthOrDareChoice,
  VoteCounts,
  WheelSlice,
  WildcardCardItem,
  WildcardKind,
  WildcardTurnState
} from "../engine/gameEngine";
import type {
  LiveFeedEntry,
  LiveVoteState,
  ReactionCode,
  RoomPresenceMember
} from "../multiplayer/roomTypes";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { CardDeck } from "./CardDeck";
import { CarrotBoxStage } from "./CarrotBoxStage";
import { ImpressionalistStage } from "./ImpressionalistStage";
import { KingsGameStage } from "./KingsGameStage";
import { LiveRoomPanel } from "./LiveRoomPanel";
import { RoundRail } from "./RoundRail";
import { SingTwistStage } from "./SingTwistStage";
import { SpinWheel } from "./SpinWheel";

interface PlayStageProps {
  gameMode: GameMode;
  players: readonly Player[];
  wheelSlices: readonly WheelSlice[];
  askerSlices: readonly WheelSlice[];
  levels: readonly LevelSummary[];
  funModes: FunModesConfig;
  kingsState: KingsGameState | null;
  carrotState: CarrotBoxState | null;
  carrotTimerSeconds: CarrotTimerSeconds;
  singState: SingTwistState | null;
  singSongs: readonly SingSongItem[];
  singTwists: readonly SingTwistItem[];
  selectedSingVibe: SingVibe;
  activeSongPoolCount: number;
  karaokeAutoplay: boolean;
  impressionState: ImpressionState | null;
  selectedImpressionPack: ImpressionPack;
  activeImpressionPoolCount: number;
  roundNumber: number;
  playedCount: number;
  wheelRotation: number;
  innerWheelRotation: number;
  spinNonce: number;
  isSpinning: boolean;
  canStart: boolean;
  activePlayer: Player | null;
  activeAsker: Player | null;
  winnerGlowSliceId: string | null;
  winnerAskerGlowSliceId: string | null;
  activePronouns: PronounSet | null;
  activeWildcard: WildcardKind | null;
  wildcardState: WildcardTurnState | null;
  activeCurse: WildcardCardItem | null;
  wildcardNote: string | null;
  doubleRemaining: number;
  questionTotal: number;
  penaltiesRemaining: number;
  penaltyTotal: number;
  pendingPassFrom: Player | null;
  truthOrDareChoice: TruthOrDareChoice | null;
  currentQuestion: QuestionItem | null;
  currentChallenge: ChallengeItem | null;
  currentPenalty: PenaltyItem | null;
  awaitingVote: boolean;
  penaltiesEnabled: boolean;
  playSetting: PlaySetting;
  reshuffleMessage: string;
  liveAnnouncement: string;
  onlineRoomCode?: string | null;
  roomMembers?: readonly RoomPresenceMember[];
  onlinePlayerIds?: ReadonlySet<string> | null;
  myClientId?: string;
  myPlayerId?: string | null;
  hostPlayerId?: string | null;
  isRoomHost?: boolean;
  isSpectator?: boolean;
  hostOverrideActive?: boolean;
  canSpinOnline?: boolean;
  canActOnCard?: boolean;
  canRevealVote?: boolean;
  turnStatusLabel?: string;
  liveVotes?: LiveVoteState | null;
  liveFeed?: readonly LiveFeedEntry[];
  privateKingSlip?: {
    decreeNumber: number;
    slipId: string;
    role: "king" | "number";
    secretNumber: number | null;
  } | null;
  privateBlufferHasCarrot?: boolean | null;
  onToggleHostOverride?: () => void;
  onJoinAsLatePlayer?: () => void;
  onSendChat?: (text: string) => void;
  onSendReaction?: (code: ReactionCode) => void;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  onSelectGameMode: (mode: GameMode) => void;
  onSpinClick: () => void;
  onSpinComplete: () => void;
  onInnerSpinComplete: () => void;
  onSelectLevel: (level: IntensityLevel) => void;
  onChooseTruthOrDare: (choice: TruthOrDareChoice) => void;
  onTruthOrDareCompleted: (choice: TruthOrDareChoice) => void;
  onPickKingSlip: (slipId: string) => void;
  onConfirmKingPeek: () => void;
  onEnterKingDecree: () => void;
  onToggleKingNumber: (secretNumber: number) => void;
  onDrawKingDareSpark: () => void;
  onClearKingDareSpark: () => void;
  onRevealCalledNumbers: () => void;
  onKingDareCompleted: () => void;
  onSetCarrotTimerSeconds: (seconds: CarrotTimerSeconds) => void;
  onOpenCarrotPeek: () => void;
  onCloseCarrotPeek: () => void;
  onDrawCarrotBluffSpark: (role: "bluffer" | "swapper") => void;
  onClearCarrotBluffSpark: () => void;
  onToggleCarrotSwap: () => void;
  onLockCarrotBoxes: (reason: "timeout" | "early") => void;
  onOpenCarrotBox: (owner: CarrotBoxOwner) => void;
  onOpenAllCarrotBoxes: () => void;
  onDealCarrotForfeit: () => void;
  onContinueAfterCarrotReveal: () => void;
  onPullSingLever: () => void;
  onSingRollComplete: () => void;
  onRerollSingSong: () => void;
  onToggleKaraokeAutoplay: () => void;
  onOverrideSingYoutubeLink: (rawInput: string) => { ok: boolean; error: string };
  onSingNailedIt: () => void;
  onSnapClapper: () => void;
  onRecastImpression: () => void;
  onDrawDirectorTwist: () => void;
  onClearDirectorTwist: () => void;
  onImpressionOscarWorthy: () => void;
  onGoToSetup: () => void;
  onAssignPassedPlayer: (playerId: string) => void;
  onFlipWildcard: () => void;
  onResolveWildcard: (choice?: "penalty" | "questions") => void;
  onAssignWildcardVictim: (targetPlayerId: string) => void;
  onUseShield: () => void;
  onUsePowerDeflect: (targetPlayerId: string) => void;
  onAnswered: () => void;
  onNextDoubleQuestion: () => void;
  onCantAnswer: () => void;
  onNewQuestion: () => void;
  onChallengeCompleted: () => void;
  onSwitchChallengeToQuestion: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onNextMultiPenalty: () => void;
  onSwapPenalty: () => void;
}

export function PlayStage({
  gameMode,
  players,
  wheelSlices,
  askerSlices,
  levels,
  funModes,
  kingsState,
  carrotState,
  carrotTimerSeconds,
  singState,
  singSongs,
  singTwists,
  selectedSingVibe,
  activeSongPoolCount,
  karaokeAutoplay,
  impressionState,
  selectedImpressionPack,
  activeImpressionPoolCount,
  roundNumber,
  playedCount,
  wheelRotation,
  innerWheelRotation,
  spinNonce,
  isSpinning,
  canStart,
  activePlayer,
  activeAsker,
  winnerGlowSliceId,
  winnerAskerGlowSliceId,
  activePronouns,
  activeWildcard,
  wildcardState,
  activeCurse,
  wildcardNote,
  doubleRemaining,
  questionTotal,
  penaltiesRemaining,
  penaltyTotal,
  pendingPassFrom,
  truthOrDareChoice,
  currentQuestion,
  currentChallenge,
  currentPenalty,
  awaitingVote,
  penaltiesEnabled,
  playSetting,
  reshuffleMessage,
  liveAnnouncement,
  onlineRoomCode = null,
  roomMembers = [],
  onlinePlayerIds = null,
  myClientId = "",
  myPlayerId = null,
  hostPlayerId = null,
  isRoomHost = true,
  isSpectator = false,
  hostOverrideActive = false,
  canSpinOnline = true,
  canActOnCard = true,
  canRevealVote = true,
  turnStatusLabel = "",
  liveVotes = null,
  liveFeed = [],
  privateKingSlip = null,
  privateBlufferHasCarrot = null,
  onToggleHostOverride,
  onJoinAsLatePlayer,
  onSendChat,
  onSendReaction,
  onCastOnlineVote,
  onRevealOnlineVote,
  onSelectGameMode,
  onSpinClick,
  onSpinComplete,
  onInnerSpinComplete,
  onSelectLevel,
  onChooseTruthOrDare,
  onTruthOrDareCompleted,
  onPickKingSlip,
  onConfirmKingPeek,
  onEnterKingDecree,
  onToggleKingNumber,
  onDrawKingDareSpark,
  onClearKingDareSpark,
  onRevealCalledNumbers,
  onKingDareCompleted,
  onSetCarrotTimerSeconds,
  onOpenCarrotPeek,
  onCloseCarrotPeek,
  onDrawCarrotBluffSpark,
  onClearCarrotBluffSpark,
  onToggleCarrotSwap,
  onLockCarrotBoxes,
  onOpenCarrotBox,
  onOpenAllCarrotBoxes,
  onDealCarrotForfeit,
  onContinueAfterCarrotReveal,
  onPullSingLever,
  onSingRollComplete,
  onRerollSingSong,
  onToggleKaraokeAutoplay,
  onOverrideSingYoutubeLink,
  onSingNailedIt,
  onSnapClapper,
  onRecastImpression,
  onDrawDirectorTwist,
  onClearDirectorTwist,
  onImpressionOscarWorthy,
  onGoToSetup,
  onAssignPassedPlayer,
  onFlipWildcard,
  onResolveWildcard,
  onAssignWildcardVictim,
  onUseShield,
  onUsePowerDeflect,
  onAnswered,
  onNextDoubleQuestion,
  onCantAnswer,
  onNewQuestion,
  onChallengeCompleted,
  onSwitchChallengeToQuestion,
  onCompleteVote,
  onSkipVote,
  onPenaltyDone,
  onNextMultiPenalty,
  onSwapPenalty
}: PlayStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const deckSlotRef = useRef<HTMLDivElement>(null);
  const isTod = gameMode === "truth-or-dare";
  const isKings = gameMode === "kings-game";
  const isCarrot = gameMode === "carrot-in-a-box";
  const isSing = gameMode === "sing-with-a-twist";
  const isImpression = gameMode === "the-impressionalist";
  const isDualRing = isTod || isCarrot;
  const isCarrotSpotlight = Boolean(
    isCarrot && !isSpinning && carrotState && carrotState.phase !== "idle"
  );
  const isSingSpotlight = Boolean(
    isSing && !isSpinning && singState && singState.phase !== "idle"
  );
  const isImpressionSpotlight = Boolean(
    isImpression && !isSpinning && impressionState && impressionState.phase !== "idle"
  );
  const isWildcardSpotlight = Boolean(
    !isTod &&
      !isKings &&
      !isCarrot &&
      !isSing &&
      !isImpression &&
      !isSpinning &&
      wildcardState &&
      wildcardState.phase !== "resolved"
  );
  const isPromptOrPenaltySpotlight = Boolean(
    !isSpinning &&
      (Boolean(currentQuestion) ||
        Boolean(currentChallenge) ||
        Boolean(currentPenalty) ||
        Boolean(pendingPassFrom) ||
        Boolean(awaitingVote) ||
        (isTod && Boolean(activePlayer)))
  );
  const isStageSpotlight =
    isCarrotSpotlight ||
    isSingSpotlight ||
    isImpressionSpotlight ||
    isWildcardSpotlight ||
    isPromptOrPenaltySpotlight;

  const spotlightFocusKey = isSpinning
    ? ""
    : currentPenalty
      ? `penalty:${currentPenalty.id}`
      : currentQuestion
        ? `question:${currentQuestion.id}`
        : currentChallenge
          ? `challenge:${currentChallenge.id}`
          : wildcardState && wildcardState.phase !== "resolved"
            ? `wildcard:${wildcardState.card.id}:${wildcardState.phase}`
            : awaitingVote
              ? `vote:${activePlayer?.id ?? "group"}`
              : pendingPassFrom
                ? `pass:${pendingPassFrom.id}`
                : isTod && activePlayer
                  ? `tod:${activePlayer.id}:${truthOrDareChoice ?? "pick"}`
                  : "";

  useEffect(() => {
    if (!spotlightFocusKey) return;
    const ensureCardVisible = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      const node = deckSlotRef.current;
      if (!node || typeof window === "undefined") return;
      const rect = node.getBoundingClientRect();
      // Bring the emphasized card fully into view on both PC and Android (Host + Guests)
      if (rect.top < 12 || rect.bottom > window.innerHeight - 12) {
        const fitsInViewport = rect.height <= window.innerHeight - 24;
        node.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: fitsInViewport ? "center" : "start"
        });
      }
    };
    const t1 = window.setTimeout(ensureCardVisible, 160);
    const t2 = window.setTimeout(ensureCardVisible, 420);
    const onVisChange = () => {
      if (document.visibilityState === "visible") {
        window.setTimeout(ensureCardVisible, 80);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [spotlightFocusKey, prefersReducedMotion]);
  const canSpinNow = isKings
    ? Boolean(canStart && kingsState && kingsState.phase === "decree")
    : isCarrot
      ? Boolean(canStart && (!carrotState || carrotState.phase === "idle"))
      : isSing
        ? Boolean(canStart && (!singState || singState.phase === "idle"))
        : isImpression
          ? Boolean(canStart && (!impressionState || impressionState.phase === "idle"))
          : Boolean(canStart && (!wildcardState || wildcardState.phase === "resolved"));

  const spinButtonLabel = isKings
    ? !canStart
      ? "Need 3+ players for King's Game"
      : isSpinning
        ? "Spinning secret numbers…"
        : kingsState?.phase === "decree"
          ? "Spin for a mystery number"
          : kingsState?.phase === "draw"
            ? "Finish drawing slips first"
            : kingsState?.phase === "king-reveal"
              ? "Start decree to spin numbers"
              : "Numbers revealed for this decree"
    : isCarrot
      ? isSpinning
        ? "Spinning for Bluffer & Swapper…"
        : carrotState && carrotState.phase !== "idle"
          ? "Finish the box duel first"
          : "Spin for Bluffer & Swapper"
      : isSing
        ? isSpinning
          ? "Picking next singer…"
          : singState && singState.phase !== "idle"
            ? "Finish performance first"
            : "Spin for next singer"
        : isImpression
          ? isSpinning
            ? "Casting next star…"
            : impressionState && impressionState.phase !== "idle"
              ? "Finish scene first"
              : "Spin for next star"
          : isWildcardSpotlight
            ? "Flip & resolve casino card first"
            : isSpinning
              ? isTod
                ? "Spinning rings…"
                : "Spinning…"
              : isTod
                ? "Spin the twin wheel"
                : "Spin the wheel";

  const enterSeq = (delaySec: number) =>
    prefersReducedMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: REDUCED_OPACITY_TRANSITION
        }
      : {
          initial: { opacity: 0, y: 14, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { ...SPRING_SNAPPY, delay: delaySec }
        };

  const isOnlineRoom = Boolean(onlineRoomCode);
  const effectiveCanSpin = canSpinNow && (!isOnlineRoom || canSpinOnline);
  const canSwitchModeOrLevel = !isSpinning && (!isOnlineRoom || isRoomHost);
  const lastFeedText = liveFeed.length > 0 ? liveFeed[liveFeed.length - 1]?.text ?? "" : "";

  return (
    <motion.section
      id="view-play"
      className={[
        "play-stage",
        isOnlineRoom ? "is-online-room" : "",
        isStageSpotlight ? "is-spotlight-active" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby="play-heading"
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={
        prefersReducedMotion
          ? REDUCED_OPACITY_TRANSITION
          : { duration: 0.5, ease: EASE_EDITORIAL }
      }
    >
      <motion.div {...enterSeq(0)}>
        <div className="play-header-row">
          <h1 id="play-heading" className="play-heading">
            Round {roundNumber}:{" "}
            {isKings
              ? "The King's Game"
              : isCarrot
                ? "Carrot in a Box"
                : isSing
                  ? "Sing with a Twist"
                  : isImpression
                    ? "The Impressionalist"
                    : isTod
                      ? "Spin to pair"
                      : "Spin to deal"}
          </h1>
          <span className="tabular-meta">
            {playedCount} of {players.length}{" "}
            {isKings
              ? "reigned as King"
              : isCarrot
                ? "faced the boxes"
                : isSing
                  ? "took the mic"
                  : isImpression
                    ? "acted a scene"
                    : isTod
                      ? "answered"
                      : "players finished"}{" "}
            this round
          </span>
        </div>
        <motion.div
          className="brass-rule"
          initial={prefersReducedMotion ? { scaleX: 1, opacity: 0 } : { scaleX: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : { duration: 0.9, delay: 0.15, ease: EASE_EDITORIAL }
          }
        />
      </motion.div>

      {isOnlineRoom && onlineRoomCode ? (
        <div id="live-turn-banner" className="live-turn-banner" role="status" aria-live="polite">
          <div className="live-turn-banner-main">
            <span className={canActOnCard ? "turn-control-pill is-yours" : "turn-control-pill"}>
              <span className="online-dot" aria-hidden="true" />
              {turnStatusLabel || (canActOnCard ? "Your controls active" : "Live synced view")}
            </span>
            {lastFeedText ? <span className="live-turn-latest">{lastFeedText}</span> : null}
          </div>

          <div className="live-turn-banner-actions">
            {isSpectator && onJoinAsLatePlayer ? (
              <button
                type="button"
                id="btn-late-join-player"
                className="control-pill"
                onClick={onJoinAsLatePlayer}
              >
                <span className="btn-label">Join roster next turn</span>
              </button>
            ) : null}
            {isRoomHost && onToggleHostOverride ? (
              <button
                type="button"
                id="btn-host-override"
                className="control-pill"
                aria-pressed={hostOverrideActive}
                onClick={onToggleHostOverride}
              >
                <span className="btn-label">
                  Host override: {hostOverrideActive ? "On" : "Off"}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className={isOnlineRoom ? "play-multiplayer-layout" : undefined}>
      <div className={isStageSpotlight ? "play-grid is-carrot-spotlight" : "play-grid"}>
        <motion.div
          layout={!prefersReducedMotion}
          className={isStageSpotlight ? "wheel-column is-mini-dock" : "wheel-column"}
          {...enterSeq(0.18)}
        >
          <SpinWheel
            slices={wheelSlices}
            playerCount={players.length}
            activePlayerId={activePlayer ? activePlayer.id : null}
            winnerGlowSliceId={winnerGlowSliceId}
            dualRing={isDualRing}
            outerRingLabel={isCarrot ? "Outer: Swapper" : "Outer: Answers"}
            innerRingLabel={isCarrot ? "Inner: Bluffer" : "Inner: Asks"}
            innerSlices={askerSlices}
            innerTargetRotation={innerWheelRotation}
            activeAskerId={isDualRing && !isSpinning ? (activeAsker ? activeAsker.id : null) : null}
            winnerAskerGlowSliceId={winnerAskerGlowSliceId}
            targetRotation={wheelRotation}
            spinNonce={spinNonce}
            isSpinning={isSpinning}
            interactive
            mini={isStageSpotlight}
            brassPointer
            canSpin={effectiveCanSpin}
            onSpinClick={onSpinClick}
            onSpinComplete={onSpinComplete}
            onInnerSpinComplete={onInnerSpinComplete}
          />

          <p id="live-wheel-result" className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </p>

          <div className={isStageSpotlight ? "wheel-dock-meta is-spotlight" : "wheel-dock-meta"}>
            {isCarrotSpotlight && activeAsker && activePlayer ? (
              <div className="dock-matchup-note">
                <span className="small-caps-label">Active duel</span>
                <p className="dock-matchup-names">
                  <strong>{activeAsker.name}</strong> vs <strong>{activePlayer.name}</strong>
                </p>
              </div>
            ) : isSingSpotlight && activePlayer ? (
              <div className="dock-matchup-note">
                <span className="small-caps-label">On the mic</span>
                <p className="dock-matchup-names">
                  <strong>{activePlayer.name}</strong>
                </p>
              </div>
            ) : isImpressionSpotlight && activePlayer ? (
              <div className="dock-matchup-note">
                <span className="small-caps-label">On set</span>
                <p className="dock-matchup-names">
                  <strong>{activePlayer.name}</strong>
                </p>
              </div>
            ) : isWildcardSpotlight && wildcardState ? (
              <div className="dock-matchup-note">
                <span className="small-caps-label">
                  {wildcardState.slotType === "doom"
                    ? "Card of Doom"
                    : wildcardState.slotType === "jackpot"
                      ? "Royal Jackpot"
                      : "Casino Wild"}
                </span>
                <p className="dock-matchup-names">
                  <strong>
                    {players.find(p => p.id === wildcardState.holderId)?.name ?? "High Roller"}
                  </strong>
                </p>
              </div>
            ) : isPromptOrPenaltySpotlight ? (
              <div className="dock-matchup-note">
                <span className="small-caps-label">
                  {currentPenalty
                    ? "Forfeit spotlight"
                    : awaitingVote
                      ? "Group vote"
                      : currentChallenge
                        ? "Bonus challenge"
                        : isTod
                          ? "Truth or Dare"
                          : "On the spot"}
                </span>
                <p className="dock-matchup-names">
                  {isTod && activeAsker && activePlayer ? (
                    <>
                      <strong>{activeAsker.name}</strong> asks <strong>{activePlayer.name}</strong>
                    </>
                  ) : (
                    <strong>
                      {activePlayer?.name ?? pendingPassFrom?.name ?? "Everyone"}
                    </strong>
                  )}
                </p>
              </div>
            ) : null}
            <button
              type="button"
              id="btn-spin"
              className={
                isStageSpotlight
                  ? "btn btn-secondary btn-block btn-spin-docked"
                  : "btn btn-primary btn-block"
              }
              disabled={isSpinning || !effectiveCanSpin}
              onClick={onSpinClick}
            >
              <span className="btn-label">
                {isOnlineRoom && !canSpinOnline && canSpinNow
                  ? "Waiting on active player..."
                  : spinButtonLabel}
              </span>
            </button>
          </div>
        </motion.div>

        <div className={isStageSpotlight ? "deck-column is-spotlight-deck" : "deck-column"}>
          <motion.div
            className="play-mode-bar play-mode-slot"
            id="play-mode-switch"
            role="group"
            aria-label="Switch game mode"
            {...enterSeq(0.28)}
          >
            <span className="small-caps-label">Mode</span>
            <div className="play-mode-pills">
              <button
                type="button"
                id="btn-play-mode-deck"
                className="control-pill"
                aria-pressed={gameMode === "question-deck"}
                disabled={!canSwitchModeOrLevel}
                onClick={() => onSelectGameMode("question-deck")}
              >
                <span className="btn-label">Question Deck</span>
              </button>
              <button
                type="button"
                id="btn-play-mode-tod"
                className="control-pill"
                aria-pressed={gameMode === "truth-or-dare"}
                disabled={!canSwitchModeOrLevel}
                onClick={() => onSelectGameMode("truth-or-dare")}
              >
                <span className="btn-label">Truth or Dare</span>
              </button>
              <button
                type="button"
                id="btn-play-mode-kings"
                className="control-pill"
                aria-pressed={gameMode === "kings-game"}
                disabled={!canSwitchModeOrLevel}
                onClick={() => onSelectGameMode("kings-game")}
              >
                <span className="btn-label">King's Game</span>
              </button>
              <button
                type="button"
                id="btn-play-mode-carrot"
                className="control-pill"
                aria-pressed={gameMode === "carrot-in-a-box"}
                disabled={!canSwitchModeOrLevel || singState?.phase === "rolling"}
                onClick={() => onSelectGameMode("carrot-in-a-box")}
              >
                <span className="btn-label">Carrot in a Box</span>
              </button>
              <button
                type="button"
                id="btn-play-mode-sing"
                className="control-pill"
                aria-pressed={gameMode === "sing-with-a-twist"}
                disabled={!canSwitchModeOrLevel || singState?.phase === "rolling"}
                onClick={() => onSelectGameMode("sing-with-a-twist")}
              >
                <span className="btn-label">Sing with a Twist</span>
              </button>
              <button
                type="button"
                id="btn-play-mode-impressionalist"
                className="control-pill"
                aria-pressed={gameMode === "the-impressionalist"}
                disabled={!canSwitchModeOrLevel || singState?.phase === "rolling"}
                onClick={() => onSelectGameMode("the-impressionalist")}
              >
                <span className="btn-label">The Impressionalist</span>
              </button>
            </div>
          </motion.div>

          <motion.div className="play-rail-slot" {...enterSeq(0.34)}>
            <RoundRail
              roundNumber={roundNumber}
              players={players}
              activePlayerId={
                isKings || ((isCarrot || isSing || isImpression) && isSpinning)
                  ? null
                  : activePlayer
                    ? activePlayer.id
                    : null
              }
              activeAskerId={
                isDualRing && !(isCarrot && isSpinning)
                  ? activeAsker
                    ? activeAsker.id
                    : null
                  : null
              }
              kingPlayerId={isKings ? (kingsState?.kingPlayerId ?? null) : null}
              gameMode={gameMode}
              playedCount={playedCount}
              onlinePlayerIds={onlinePlayerIds}
              myPlayerId={myPlayerId}
              hostPlayerId={hostPlayerId}
            />
          </motion.div>

          {!isTod && !isKings && !isCarrot && !isSing && !isImpression ? (
            <motion.div className="levels-block" {...enterSeq(0.46)}>
              <h2 className="section-heading">Intensity level</h2>
              <div id="play-level-grid" className="level-grid" role="group" aria-label="Switch intensity level">
                {levels.map(item => (
                  <button
                    key={item.level}
                    type="button"
                    className="level-tab"
                    data-level={item.level}
                    aria-pressed={item.active}
                    disabled={!canSwitchModeOrLevel}
                    onClick={() => onSelectLevel(item.level)}
                  >
                    <span className="level-tab-title">{item.level}</span>
                    <span className="level-tab-count">{item.remaining} left</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : null}

          {reshuffleMessage && !isTod && !isKings && !isCarrot && !isSing && !isImpression ? (
            <div id="reshuffle-banner" className="status-banner" role="status" aria-live="polite">
              {reshuffleMessage}
            </div>
          ) : null}

          <motion.div
            ref={deckSlotRef}
            className={
              isOnlineRoom && !canActOnCard && !awaitingVote
                ? "play-deck-slot is-watching-turn"
                : "play-deck-slot"
            }
            {...enterSeq(0.58)}
          >
            {isKings ? (
              <KingsGameStage
                players={players}
                kingsState={kingsState}
                currentPenalty={currentPenalty}
                remoteMode={playSetting === "remote"}
                onlineMode={isOnlineRoom}
                myPlayerId={myPlayerId}
                myClientId={myClientId}
                onlineCount={roomMembers.length}
                privateKingSlip={privateKingSlip}
                liveVotes={liveVotes}
                canRevealVote={canRevealVote}
                onCastOnlineVote={onCastOnlineVote}
                onRevealOnlineVote={onRevealOnlineVote}
                awaitingVote={awaitingVote}
                isSpinning={isSpinning}
                penaltiesEnabled={penaltiesEnabled}
                funModes={funModes}
                onPickSlip={onPickKingSlip}
                onConfirmPeek={onConfirmKingPeek}
                onEnterDecree={onEnterKingDecree}
                onToggleNumber={onToggleKingNumber}
                onDrawDareSpark={onDrawKingDareSpark}
                onClearDareSpark={onClearKingDareSpark}
                onRevealCalled={onRevealCalledNumbers}
                onDareCompleted={onKingDareCompleted}
                onRefuse={onCantAnswer}
                onCompleteVote={onCompleteVote}
                onSkipVote={onSkipVote}
                onPenaltyDone={onPenaltyDone}
                onSwapPenalty={onSwapPenalty}
                onGoToSetup={onGoToSetup}
              />
            ) : isCarrot ? (
              <CarrotBoxStage
                players={players}
                carrotState={carrotState}
                carrotTimerSeconds={carrotTimerSeconds}
                spotlight={isCarrotSpotlight}
                currentPenalty={currentPenalty}
                remoteMode={playSetting === "remote"}
                onlineMode={isOnlineRoom}
                myPlayerId={myPlayerId}
                myClientId={myClientId}
                onlineCount={roomMembers.length}
                privateBlufferHasCarrot={privateBlufferHasCarrot}
                liveVotes={liveVotes}
                canRevealVote={canRevealVote}
                onCastOnlineVote={onCastOnlineVote}
                onRevealOnlineVote={onRevealOnlineVote}
                awaitingVote={awaitingVote}
                isSpinning={isSpinning}
                penaltiesEnabled={penaltiesEnabled}
                funModes={funModes}
                onSetTimerSeconds={onSetCarrotTimerSeconds}
                onOpenPeek={onOpenCarrotPeek}
                onClosePeek={onCloseCarrotPeek}
                onDrawBluffSpark={onDrawCarrotBluffSpark}
                onClearBluffSpark={onClearCarrotBluffSpark}
                onToggleSwap={onToggleCarrotSwap}
                onLockBoxes={onLockCarrotBoxes}
                onOpenBox={onOpenCarrotBox}
                onOpenAllBoxes={onOpenAllCarrotBoxes}
                onDealForfeit={onDealCarrotForfeit}
                onContinueAfterReveal={onContinueAfterCarrotReveal}
                onCompleteVote={onCompleteVote}
                onSkipVote={onSkipVote}
                onPenaltyDone={onPenaltyDone}
                onSwapPenalty={onSwapPenalty}
              />
            ) : isSing ? (
              <SingTwistStage
                players={players}
                singState={singState}
                songs={singSongs}
                twists={singTwists}
                selectedSingVibe={selectedSingVibe}
                activeSongPoolCount={activeSongPoolCount}
                currentPenalty={currentPenalty}
                remoteMode={playSetting === "remote"}
                onlineMode={isOnlineRoom}
                myClientId={myClientId}
                onlineCount={roomMembers.length}
                liveVotes={liveVotes}
                canRevealVote={canRevealVote}
                onCastOnlineVote={onCastOnlineVote}
                onRevealOnlineVote={onRevealOnlineVote}
                awaitingVote={awaitingVote}
                isSpinning={isSpinning}
                penaltiesEnabled={penaltiesEnabled}
                funModes={funModes}
                karaokeAutoplay={karaokeAutoplay}
                onPullLever={onPullSingLever}
                onRollComplete={onSingRollComplete}
                onRerollSong={onRerollSingSong}
                onToggleKaraokeAutoplay={onToggleKaraokeAutoplay}
                onOverrideYoutubeLink={onOverrideSingYoutubeLink}
                onNailedIt={onSingNailedIt}
                onStageFright={onCantAnswer}
                onCompleteVote={onCompleteVote}
                onSkipVote={onSkipVote}
                onPenaltyDone={onPenaltyDone}
                onSwapPenalty={onSwapPenalty}
              />
            ) : isImpression ? (
              <ImpressionalistStage
                players={players}
                impressionState={impressionState}
                selectedImpressionPack={selectedImpressionPack}
                activeImpressionPoolCount={activeImpressionPoolCount}
                currentPenalty={currentPenalty}
                remoteMode={playSetting === "remote"}
                onlineMode={isOnlineRoom}
                myClientId={myClientId}
                onlineCount={roomMembers.length}
                liveVotes={liveVotes}
                canRevealVote={canRevealVote}
                onCastOnlineVote={onCastOnlineVote}
                onRevealOnlineVote={onRevealOnlineVote}
                awaitingVote={awaitingVote}
                isSpinning={isSpinning}
                penaltiesEnabled={penaltiesEnabled}
                funModes={funModes}
                onSnapClapper={onSnapClapper}
                onRecast={onRecastImpression}
                onDrawDirectorTwist={onDrawDirectorTwist}
                onClearDirectorTwist={onClearDirectorTwist}
                onOscarWorthy={onImpressionOscarWorthy}
                onCutForfeit={onCantAnswer}
                onCompleteVote={onCompleteVote}
                onSkipVote={onSkipVote}
                onPenaltyDone={onPenaltyDone}
                onSwapPenalty={onSwapPenalty}
              />
            ) : (
              <CardDeck
                gameMode={gameMode}
                players={players}
                activePlayer={activePlayer}
                activeAsker={activeAsker}
                activePronouns={activePronouns}
                activeWildcard={activeWildcard}
                wildcardState={wildcardState}
                activeCurse={activeCurse}
                wildcardNote={wildcardNote}
                doubleRemaining={doubleRemaining}
                questionTotal={questionTotal}
                penaltiesRemaining={penaltiesRemaining}
                penaltyTotal={penaltyTotal}
                pendingPassFrom={pendingPassFrom}
                truthOrDareChoice={truthOrDareChoice}
                currentQuestion={currentQuestion}
                currentChallenge={currentChallenge}
                currentPenalty={currentPenalty}
                remoteMode={playSetting === "remote"}
                onlineMode={isOnlineRoom}
                myClientId={myClientId}
                onlineCount={roomMembers.length}
                liveVotes={liveVotes}
                canRevealVote={canRevealVote}
                onCastOnlineVote={onCastOnlineVote}
                onRevealOnlineVote={onRevealOnlineVote}
                awaitingVote={awaitingVote}
                isSpinning={isSpinning}
                penaltiesEnabled={penaltiesEnabled}
                funModes={funModes}
                onChooseTruthOrDare={onChooseTruthOrDare}
                onTruthOrDareCompleted={onTruthOrDareCompleted}
                onAssignPassedPlayer={onAssignPassedPlayer}
                onFlipWildcard={onFlipWildcard}
                onResolveWildcard={onResolveWildcard}
                onAssignWildcardVictim={onAssignWildcardVictim}
                onUseShield={onUseShield}
                onUsePowerDeflect={onUsePowerDeflect}
                onAnswered={onAnswered}
                onNextDoubleQuestion={onNextDoubleQuestion}
                onCantAnswer={onCantAnswer}
                onNewQuestion={onNewQuestion}
                onChallengeCompleted={onChallengeCompleted}
                onSwitchChallengeToQuestion={onSwitchChallengeToQuestion}
                onCompleteVote={onCompleteVote}
                onSkipVote={onSkipVote}
                onPenaltyDone={onPenaltyDone}
                onNextMultiPenalty={onNextMultiPenalty}
                onSwapPenalty={onSwapPenalty}
              />
            )}
          </motion.div>
        </div>
      </div>

      {isOnlineRoom && onlineRoomCode && onSendChat && onSendReaction ? (
        <LiveRoomPanel
          roomCode={onlineRoomCode}
          members={roomMembers}
          feed={liveFeed}
          onSendChat={onSendChat}
          onSendReaction={onSendReaction}
        />
      ) : null}
      </div>
    </motion.section>
  );
}

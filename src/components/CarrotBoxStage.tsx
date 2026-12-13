import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  CarrotBoxOwner,
  CarrotBoxState,
  CarrotTimerSeconds,
  FunModesConfig,
  PenaltyItem,
  Player,
  VoteCounts
} from "../engine/gameEngine";
import { soundEngine } from "../audio/soundEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { CarrotBox3D } from "./CarrotBox3D";
import { PenaltyBadges } from "./PenaltyBadges";
import { VoteCard } from "./VoteCard";

interface CarrotBoxStageProps {
  players: readonly Player[];
  carrotState: CarrotBoxState | null;
  carrotTimerSeconds: CarrotTimerSeconds;
  spotlight?: boolean;
  currentPenalty: PenaltyItem | null;
  remoteMode?: boolean;
  onlineMode?: boolean;
  myPlayerId?: string | null;
  myClientId?: string;
  onlineCount?: number;
  privateBlufferHasCarrot?: boolean | null;
  liveVotes?: LiveVoteState | null;
  canRevealVote?: boolean;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  awaitingVote: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  onSetTimerSeconds: (seconds: CarrotTimerSeconds) => void;
  onOpenPeek: () => void;
  onClosePeek: () => void;
  onDrawBluffSpark: (role: "bluffer" | "swapper") => void;
  onClearBluffSpark: () => void;
  onToggleSwap: () => void;
  onLockBoxes: (reason: "timeout" | "early") => void;
  onOpenBox: (owner: CarrotBoxOwner) => void;
  onOpenAllBoxes: () => void;
  onDealForfeit: () => void;
  onContinueAfterReveal: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onSwapPenalty: () => void;
}

const BLUFF_DURATIONS: readonly CarrotTimerSeconds[] = [15, 30, 60];

interface BluffClockProps {
  durationSeconds: CarrotTimerSeconds;
  resetKey: string;
  onChangeDuration: (seconds: CarrotTimerSeconds) => void;
  onExpire: () => void;
}

function BluffClock({
  durationSeconds,
  resetKey,
  onChangeDuration,
  onExpire
}: BluffClockProps) {
  const prefersReducedMotion = useReducedMotion();
  const [secondsLeft, setSecondsLeft] = useState<number>(durationSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  const expiredRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(durationSeconds);
    setIsPaused(false);
    expiredRef.current = false;
  }, [durationSeconds, resetKey]);

  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) return 0;
        const next = prev - 1;
        if (next <= 5) {
          soundEngine.playCountdownTick(next <= 3);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0 && !expiredRef.current) {
      expiredRef.current = true;
      onExpireRef.current();
    }
  }, [secondsLeft]);

  const progress = Math.max(0, Math.min(1, secondsLeft / durationSeconds));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const ringStroke =
    secondsLeft <= 5 ? "var(--accent)" : secondsLeft <= 10 ? "var(--gold)" : "var(--emerald)";

  return (
    <div className="bluff-clock-bar" aria-label="Bluff decision countdown clock">
      <div className="bluff-clock-main">
        <div className="timer-readout">
          {!prefersReducedMotion ? (
            <svg
              className="timer-ring-svg"
              width="50"
              height="50"
              viewBox="0 0 48 48"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={radius}
                stroke="var(--border-subtle)"
                strokeWidth="4.5"
              />
              <motion.circle
                cx="24"
                cy="24"
                r={radius}
                stroke={ringStroke}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.85, ease: "linear" }}
                transform="rotate(-90 24 24)"
              />
            </svg>
          ) : null}

          <div className="timer-text-col">
            <span
              className={secondsLeft <= 5 ? "timer-seconds is-urgent" : "timer-seconds"}
              aria-live="off"
            >
              {secondsLeft}s
            </span>
            <span className="timer-sub">
              {isPaused
                ? "Bluff clock paused"
                : secondsLeft <= 5
                  ? "Final seconds! Boxes lock at 0s"
                  : "Swap freely until time runs out"}
            </span>
          </div>
        </div>

        <button
          type="button"
          id="btn-carrot-timer-pause"
          className="control-pill"
          aria-pressed={isPaused}
          onClick={() => setIsPaused(prev => !prev)}
        >
          <span className="btn-label">{isPaused ? "Resume" : "Pause"}</span>
        </button>
      </div>

      <div className="bluff-clock-durations" role="group" aria-label="Bluff clock length">
        <span className="small-caps-label">Clock length</span>
        <div className="timer-duration-pills">
          {BLUFF_DURATIONS.map(secs => (
            <button
              key={secs}
              type="button"
              id={`btn-carrot-clock-${secs}`}
              className="control-pill"
              aria-pressed={durationSeconds === secs}
              onClick={() => onChangeDuration(secs)}
            >
              <span className="btn-label">{secs}s</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CarrotBoxStage({
  players,
  carrotState,
  carrotTimerSeconds,
  spotlight = false,
  currentPenalty,
  remoteMode = false,
  onlineMode = false,
  myPlayerId = null,
  myClientId = "",
  onlineCount = 0,
  privateBlufferHasCarrot = null,
  liveVotes = null,
  canRevealVote = true,
  onCastOnlineVote,
  onRevealOnlineVote,
  awaitingVote,
  isSpinning,
  penaltiesEnabled,
  funModes,
  onSetTimerSeconds,
  onOpenPeek,
  onClosePeek,
  onDrawBluffSpark,
  onClearBluffSpark,
  onToggleSwap,
  onLockBoxes,
  onOpenBox,
  onOpenAllBoxes,
  onDealForfeit,
  onContinueAfterReveal,
  onCompleteVote,
  onSkipVote,
  onPenaltyDone,
  onSwapPenalty
}: CarrotBoxStageProps) {
  const prefersReducedMotion = useReducedMotion();

  const bluffer = carrotState?.blufferId
    ? players.find(p => p.id === carrotState.blufferId) ?? null
    : null;
  const swapper = carrotState?.swapperId
    ? players.find(p => p.id === carrotState.swapperId) ?? null
    : null;
  const winner = carrotState?.winnerId
    ? players.find(p => p.id === carrotState.winnerId) ?? null
    : null;
  const loser = carrotState?.loserId
    ? players.find(p => p.id === carrotState.loserId) ?? null
    : null;

  const phase = carrotState?.phase ?? "idle";
  const blufferHasCarrotAtStart =
    carrotState?.carrotInitialBox !== null && carrotState?.carrotInitialBox !== undefined
      ? carrotState.carrotInitialBox === "bluffer"
      : Boolean(privateBlufferHasCarrot);
  const blufferWon = Boolean(carrotState && carrotState.finalCarrotHolder === "bluffer");
  const boxesSwapped = Boolean(carrotState?.boxesSwapped);
  const swapCount = carrotState?.swapCount ?? 0;
  const swapperChoseSwap = Boolean(carrotState?.swapperChoseSwap);
  const openedBoxes = carrotState?.openedBoxes ?? { bluffer: false, swapper: false };
  const arenaCls = spotlight ? "carrot-boxes-arena is-spotlight" : "carrot-boxes-arena";

  // Keep peek-guard & peek-open on the same card key so the 3D lid animates smoothly off Box A
  const cardKey = awaitingVote
    ? `carrot-vote-${carrotState?.duelNumber ?? 0}`
    : currentPenalty
      ? `carrot-penalty-${currentPenalty.id}`
      : isSpinning
        ? "carrot-spinning"
        : phase === "peek-guard" || phase === "peek-open"
          ? `carrot-peek-${carrotState?.duelNumber ?? 0}`
          : phase === "unbox" || phase === "reveal"
            ? `carrot-unbox-${carrotState?.duelNumber ?? 0}`
            : `carrot-${phase}-${carrotState?.duelNumber ?? 0}`;

  const cardMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: REDUCED_OPACITY_TRANSITION
      }
    : {
        initial: { opacity: 0, y: 18, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.16 } },
        transition: SPRING_SNAPPY
      };

  const renderCard = () => {
    if (awaitingVote) {
      return (
        <VoteCard
          key={cardKey}
          speakerLabel={winner?.name ?? bluffer?.name ?? "That bluff"}
          onlineMode={onlineMode}
          liveVotes={liveVotes}
          myClientId={myClientId}
          onlineCount={onlineCount}
          canReveal={canRevealVote}
          onCastOnlineVote={onCastOnlineVote}
          onRevealOnlineVote={onRevealOnlineVote}
          onCompleteVote={onCompleteVote}
          onSkipVote={onSkipVote}
        />
      );
    }

    if (currentPenalty) {
      return (
        <motion.article
          key={cardKey}
          id="carrot-penalty-card"
          className={
            currentPenalty.tier === "doom"
              ? "card card-prompt card-penalty is-doom-grade"
              : "card card-prompt card-penalty"
          }
          aria-live="polite"
          {...cardMotion}
        >
          <div className="penalty-card-head">
            <span className="prompt-meta">
              Empty Box Forfeit / {currentPenalty.type === "physical" ? "Physical" : "Spoken"}
            </span>
            <PenaltyBadges penalty={currentPenalty} remoteMode={remoteMode} />
          </div>

          <p className="player-turn-cue">
            <strong>{loser?.name ?? "Loser"}</strong> ended up with the empty box and takes a
            lighthearted forfeit:
          </p>

          <p className="question-text-static">{currentPenalty.text}</p>

          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-penalty-done"
              className="btn btn-primary"
              onClick={onPenaltyDone}
            >
              <span className="btn-label">Forfeit done</span>
            </button>
            {currentPenalty.type === "physical" ? (
              <button
                type="button"
                id="btn-carrot-penalty-swap"
                className="btn btn-secondary"
                onClick={onSwapPenalty}
              >
                <span className="btn-label">Swap for spoken</span>
              </button>
            ) : null}
          </div>
        </motion.article>
      );
    }

    if (isSpinning || phase === "idle" || !carrotState || !bluffer || !swapper) {
      return (
        <motion.article
          key={cardKey}
          id="carrot-stage-card"
          className="card card-prompt card-carrot-emerald"
          aria-live="polite"
          {...cardMotion}
        >
          <p className="prompt-meta">Carrot in a Box / Ready to bluff</p>
          <h2 className="question-text-static">
            {isSpinning
              ? "Spinning for the Bluffer and Swapper…"
              : "Spin the twin wheel to assign both 3D boxes"}
          </h2>

          <div className="carrot-boxes-arena is-idle-preview" aria-hidden="true">
            <div className="mystery-box-tile is-bluffer">
              <CarrotBox3D
                boxLabel="Box A"
                tone="cobalt"
                size="compact"
                isOpen={false}
                interactive={false}
                contents="hidden"
              />
              <span className="mystery-box-title">Box A</span>
              <span className="mystery-box-sub">Inner ring peeks</span>
            </div>
            <div className="mystery-box-tile is-swapper">
              <CarrotBox3D
                boxLabel="Box B"
                tone="emerald"
                size="compact"
                isOpen={false}
                interactive={false}
                contents="hidden"
              />
              <span className="mystery-box-title">Box B</span>
              <span className="mystery-box-sub">Outer ring decides</span>
            </div>
          </div>

          <p className="status-copy">
            Once the wheel lands, it docks aside and the 3D boxes take center stage. Lift Box A's
            lid privately, swap on the {carrotTimerSeconds}s Bluff Clock, then pull the lids off at
            0s to see who holds the carrot!
          </p>
        </motion.article>
      );
    }

    if (phase === "peek-guard" || phase === "peek-open") {
      const isPeekOpen = phase === "peek-open";
      const isPrivateViewer = !onlineMode || myPlayerId === bluffer.id;
      if (!isPrivateViewer) {
        return (
          <motion.article
            key={`${cardKey}-masked`}
            id="carrot-peek-masked-card"
            className="card card-prompt card-carrot-emerald"
            aria-live="polite"
            {...cardMotion}
          >
            <div className="prompt-header">
              <span className="prompt-meta">
                Duel {carrotState.duelNumber} / Private Bluffer Peek
              </span>
            </div>

            <div className="carrot-matchup-row">
              <span className="role-pill is-bluffer">Bluffer: {bluffer.name}</span>
              <span className="matchup-vs" aria-hidden="true">
                vs
              </span>
              <span className="role-pill is-swapper">Swapper: {swapper.name}</span>
            </div>

            <div className="carrot-peek-stage is-guard">
              <div className="carrot-peek-copy">
                <h2 className="carrot-peek-title">
                  {isPeekOpen
                    ? `${bluffer.name} is staring inside Box A right now!`
                    : `Waiting for ${bluffer.name} to peek inside Box A...`}
                </h2>
                <p className="status-copy">
                  Only {bluffer.name}'s screen can see whether Box A holds the carrot or is empty.
                  Watch their reaction! The {carrotTimerSeconds}s Bluff Clock starts as soon as they
                  snap the lid shut.
                </p>
              </div>
              <div className="carrot-peek-pedestal" aria-hidden="true">
                <CarrotBox3D
                  boxLabel="Box A"
                  tone="cobalt"
                  size="hero"
                  isOpen={false}
                  interactive={false}
                  contents="hidden"
                />
              </div>
            </div>
          </motion.article>
        );
      }

      return (
        <motion.article
          key={cardKey}
          id="carrot-stage-card"
          className={`card card-prompt ${
            isPeekOpen
              ? blufferHasCarrotAtStart
                ? "card-carrot-winner"
                : "card-carrot-empty"
              : "card-carrot-emerald"
          }`}
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              {isPeekOpen
                ? `Private Peek for ${bluffer.name} / Keep it secret`
                : `Duel ${carrotState.duelNumber} / Step 1: Private 3D box peek`}
            </span>
          </div>

          {onlineMode ? (
            <div className="private-secret-banner" role="status">
              Private to your screen: only you can peek inside Box A
            </div>
          ) : null}

          <div className="carrot-matchup-row">
            <span className="role-pill is-bluffer">Bluffer: {bluffer.name}</span>
            <span className="matchup-vs" aria-hidden="true">
              vs
            </span>
            <span className="role-pill is-swapper">Swapper: {swapper.name}</span>
          </div>

          <div
            className={
              isPeekOpen
                ? "carrot-peek-stage is-open"
                : "carrot-peek-stage is-guard"
            }
          >
            {!isPeekOpen ? (
              <div className="carrot-peek-copy">
                <h2 className="carrot-peek-title">Pass the screen to {bluffer.name}</h2>
                <p className="status-copy">
                  <strong>{swapper.name}</strong> and everyone else, look away! Drag Box A's 3D lid
                  upward (or tap it) to peek inside.
                </p>
              </div>
            ) : (
              <div className="carrot-peek-copy">
                <h2 className="carrot-secret-heading">
                  {blufferHasCarrotAtStart ? "YOU HAVE THE CARROT!" : "YOUR BOX IS EMPTY!"}
                </h2>
                <p className="status-copy">
                  {blufferHasCarrotAtStart
                    ? `Keep a straight face and convince ${swapper.name} NOT to swap before the clock hits 0s!`
                    : `Sell the lie! Convince ${swapper.name} you have the carrot so they SWAP boxes before time ends.`}
                </p>
              </div>
            )}

            <div className="carrot-peek-pedestal">
              <CarrotBox3D
                id="box3d-peek-a"
                boxLabel="Box A"
                tone="cobalt"
                size="hero"
                isOpen={isPeekOpen}
                interactive={!isPeekOpen}
                contents={isPeekOpen ? (blufferHasCarrotAtStart ? "carrot" : "empty") : "hidden"}
                dragHint="Drag lid up or tap"
                ariaLabel={`Lift lid off Box A to peek privately for ${bluffer.name}`}
                onOpen={onOpenPeek}
              />
            </div>
          </div>

          <div className="card-actions">
            {!isPeekOpen ? (
              <button
                type="button"
                id="btn-carrot-peek"
                className="btn btn-cobalt"
                onClick={onOpenPeek}
              >
                <span className="btn-label">Lift lid to peek inside Box A</span>
              </button>
            ) : (
              <button
                type="button"
                id="btn-carrot-hide"
                className="btn btn-primary"
                onClick={onClosePeek}
              >
                <span className="btn-label">
                  Snap lid shut &amp; start {carrotTimerSeconds}s Bluff Clock
                </span>
              </button>
            )}
          </div>
        </motion.article>
      );
    }

    if (phase === "bluff") {
      const boxATile = (
        <motion.div
          key="sealed-box-a"
          layout={!prefersReducedMotion}
          layoutId={prefersReducedMotion ? undefined : `carrot-box-a-${carrotState.duelNumber}`}
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : { duration: 0.44, ease: EASE_EDITORIAL }
          }
          className="mystery-box-tile is-bluffer is-3d-pedestal"
        >
          <CarrotBox3D
            boxLabel="Box A"
            tone="cobalt"
            size="hero"
            isOpen={false}
            interactive={false}
            contents="hidden"
          />
          <span className="mystery-box-title">Box A</span>
          <span className="mystery-box-sub">
            {boxesSwapped ? `Checked by ${bluffer.name}` : "Checked secretly"}
          </span>
        </motion.div>
      );

      const boxBTile = (
        <motion.div
          key="sealed-box-b"
          layout={!prefersReducedMotion}
          layoutId={prefersReducedMotion ? undefined : `carrot-box-b-${carrotState.duelNumber}`}
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : { duration: 0.44, ease: EASE_EDITORIAL }
          }
          className="mystery-box-tile is-swapper is-3d-pedestal"
        >
          <CarrotBox3D
            boxLabel="Box B"
            tone="emerald"
            size="hero"
            isOpen={false}
            interactive={false}
            contents="hidden"
          />
          <span className="mystery-box-title">Box B</span>
          <span className="mystery-box-sub">Unopened sealed box</span>
        </motion.div>
      );

      return (
        <motion.article
          key={cardKey}
          id="carrot-stage-card"
          className="card card-prompt card-carrot-emerald"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Duel {carrotState.duelNumber} / Step 2: Bluff &amp; swap before 0s
            </span>
          </div>

          <div className="carrot-matchup-row">
            <span className="role-pill is-bluffer">Bluffer: {bluffer.name}</span>
            <span className="matchup-vs" aria-hidden="true">
              vs
            </span>
            <span className="role-pill is-swapper">Swapper: {swapper.name}</span>
          </div>

          <BluffClock
            durationSeconds={carrotTimerSeconds}
            resetKey={`carrot-clock-${carrotState.duelNumber}`}
            onChangeDuration={onSetTimerSeconds}
            onExpire={() => onLockBoxes("timeout")}
          />

          <div className={arenaCls}>
            <div className="carrot-seat-col">
              <span className="carrot-seat-owner">{bluffer.name} holds</span>
              {!boxesSwapped ? boxATile : boxBTile}
            </div>
            <div className="carrot-seat-col">
              <span className="carrot-seat-owner">{swapper.name} holds</span>
              {!boxesSwapped ? boxBTile : boxATile}
            </div>
          </div>

          <div
            className={boxesSwapped ? "carrot-swap-status is-swapped" : "carrot-swap-status"}
            role="status"
          >
            <span>
              {boxesSwapped
                ? `Boxes swapped (${swapper.name} holds Box A, lids locked shut until 0s)`
                : `Original boxes (${swapper.name} holds Box B, lids locked shut until 0s)`}
            </span>
            {swapCount > 0 ? (
              <span className="tabular-meta">
                {swapCount} {swapCount === 1 ? "swap" : "swaps"}
              </span>
            ) : null}
          </div>

          <div className="carrot-decision-row">
            <button
              type="button"
              id="btn-carrot-toggle-swap"
              className={boxesSwapped ? "btn btn-cobalt" : "btn btn-primary"}
              onClick={onToggleSwap}
            >
              <span className="btn-label">
                {boxesSwapped ? "Swap back! (Return to Box B)" : "Swap boxes! (Take Box A)"}
              </span>
            </button>
            <button
              type="button"
              id="btn-carrot-lock-early"
              className="btn btn-secondary"
              onClick={() => onLockBoxes("early")}
            >
              <span className="btn-label">Lock boxes early</span>
            </button>
          </div>

          <div className="carrot-spark-controls">
            <button
              type="button"
              id="btn-carrot-spark-grill"
              className="control-pill"
              onClick={() => onDrawBluffSpark("swapper")}
            >
              <span className="btn-label">Grill question</span>
            </button>
            <button
              type="button"
              id="btn-carrot-spark-bluff"
              className="control-pill"
              onClick={() => onDrawBluffSpark("bluffer")}
            >
              <span className="btn-label">Bluff tactic</span>
            </button>
          </div>

          <AnimatePresence>
            {carrotState.currentBluffSpark ? (
              <motion.div
                key={carrotState.currentBluffSpark.id}
                className="bluff-spark-box"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
              >
                <div className="bluff-spark-header">
                  <span className="small-caps-label">
                    {carrotState.currentBluffSpark.category} for{" "}
                    {carrotState.currentBluffSpark.role === "swapper"
                      ? swapper.name
                      : bluffer.name}
                  </span>
                  <button
                    type="button"
                    className="btn-link-subtle"
                    onClick={onClearBluffSpark}
                  >
                    Hide
                  </button>
                </div>
                <p className="bluff-spark-copy">{carrotState.currentBluffSpark.text}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.article>
      );
    }

    // Phases: "unbox" and "reveal" share the same mounted 3D boxes so lids animate off seamlessly!
    const isRevealed = phase === "reveal";
    const blufferBoxTone: "cobalt" | "emerald" = swapperChoseSwap ? "emerald" : "cobalt";
    const swapperBoxTone: "cobalt" | "emerald" = swapperChoseSwap ? "cobalt" : "emerald";
    const blufferBoxLabel: "Box A" | "Box B" = swapperChoseSwap ? "Box B" : "Box A";
    const swapperBoxLabel: "Box A" | "Box B" = swapperChoseSwap ? "Box A" : "Box B";
    const blufferHasCarrot = carrotState.finalCarrotHolder === "bluffer";
    const swapperHasCarrot = carrotState.finalCarrotHolder === "swapper";
    const blufferOpen = isRevealed || openedBoxes.bluffer;
    const swapperOpen = isRevealed || openedBoxes.swapper;
    const openedCount = (blufferOpen ? 1 : 0) + (swapperOpen ? 1 : 0);

    return (
      <motion.article
        key={cardKey}
        id="carrot-stage-card"
        className={`card card-prompt ${isRevealed ? "card-carrot-winner" : "card-carrot-locked"}`}
        aria-live="polite"
        {...cardMotion}
      >
        <div className="prompt-header">
          <span className="prompt-meta">
            {isRevealed
              ? `Duel ${carrotState.duelNumber} / Boxes opened (${
                  swapperChoseSwap ? "Swapped!" : "Kept original boxes"
                })`
              : `Duel ${carrotState.duelNumber} / Step 3: Time's up! Pull the lids off`}
          </span>
        </div>

        {isRevealed ? (
          <div className="carrot-result-banner">
            <h2 className="carrot-result-heading">{winner?.name ?? "Winner"} wins the Carrot!</h2>
            <p className="status-copy">
              {swapperChoseSwap
                ? `${swapper.name} ended up swapping boxes. `
                : `${swapper.name} ended up keeping Box B. `}
              {blufferWon
                ? `${bluffer.name} pulled off the bluff!`
                : `${swapper.name} saw right through ${bluffer.name}!`}
            </p>
          </div>
        ) : (
          <div className="carrot-lock-banner">
            <h2 className="carrot-peek-title">Boxes locked! Lift each 3D lid</h2>
            <p className="status-copy">
              Final choice:{" "}
              <strong>
                {swapperChoseSwap
                  ? `${swapper.name} swapped for Box A`
                  : `${swapper.name} kept Box B`}
              </strong>
              . Drag either lid upward (or tap) to open one box at a time, or open both together!
            </p>
          </div>
        )}

        <div className={arenaCls}>
          <div className="carrot-seat-col">
            <span className="carrot-seat-owner">
              {bluffer.name} ({blufferBoxLabel})
            </span>
            <div
              className={`mystery-box-tile is-3d-pedestal ${
                blufferOpen
                  ? blufferHasCarrot
                    ? "has-carrot"
                    : "is-empty"
                  : blufferBoxTone === "cobalt"
                    ? "is-bluffer"
                    : "is-swapper"
              }`}
            >
              <CarrotBox3D
                id="btn-unbox-bluffer"
                boxLabel={blufferBoxLabel}
                tone={blufferBoxTone}
                size="hero"
                isOpen={blufferOpen}
                interactive={!blufferOpen}
                contents={blufferOpen ? (blufferHasCarrot ? "carrot" : "empty") : "hidden"}
                dragHint={openedCount === 1 ? "Pull last lid off" : "Drag lid up or tap"}
                ariaLabel={`Lift lid off ${bluffer.name}'s ${blufferBoxLabel}`}
                onOpen={() => onOpenBox("bluffer")}
              />
              <span className="mystery-box-title">{bluffer.name}</span>
              <span className="mystery-box-sub">
                {blufferOpen
                  ? blufferHasCarrot
                    ? isRevealed
                      ? "Carrot winner (+1)"
                      : "CARROT FOUND!"
                    : "Empty box"
                  : "Sealed and locked"}
              </span>
            </div>
          </div>

          <div className="carrot-seat-col">
            <span className="carrot-seat-owner">
              {swapper.name} ({swapperBoxLabel})
            </span>
            <div
              className={`mystery-box-tile is-3d-pedestal ${
                swapperOpen
                  ? swapperHasCarrot
                    ? "has-carrot"
                    : "is-empty"
                  : swapperBoxTone === "cobalt"
                    ? "is-bluffer"
                    : "is-swapper"
              }`}
            >
              <CarrotBox3D
                id="btn-unbox-swapper"
                boxLabel={swapperBoxLabel}
                tone={swapperBoxTone}
                size="hero"
                isOpen={swapperOpen}
                interactive={!swapperOpen}
                contents={swapperOpen ? (swapperHasCarrot ? "carrot" : "empty") : "hidden"}
                dragHint={openedCount === 1 ? "Pull last lid off" : "Drag lid up or tap"}
                ariaLabel={`Lift lid off ${swapper.name}'s ${swapperBoxLabel}`}
                onOpen={() => onOpenBox("swapper")}
              />
              <span className="mystery-box-title">{swapper.name}</span>
              <span className="mystery-box-sub">
                {swapperOpen
                  ? swapperHasCarrot
                    ? isRevealed
                      ? "Carrot winner (+1)"
                      : "CARROT FOUND!"
                    : "Empty box"
                  : "Sealed and locked"}
              </span>
            </div>
          </div>
        </div>

        {isRevealed ? (
          <>
            <div className="carrot-scoreboard-strip" aria-label="Duel Carrot scores">
              <span>
                {bluffer.name}: <strong>{bluffer.stats.carrotWins}</strong>{" "}
                {bluffer.stats.carrotWins === 1 ? "carrot" : "carrots"}
              </span>
              <span>
                {swapper.name}: <strong>{swapper.stats.carrotWins}</strong>{" "}
                {swapper.stats.carrotWins === 1 ? "carrot" : "carrots"}
              </span>
            </div>

            <div className="card-actions">
              {penaltiesEnabled && loser ? (
                <>
                  <button
                    type="button"
                    id="btn-carrot-forfeit"
                    className="btn btn-primary"
                    onClick={onDealForfeit}
                  >
                    <span className="btn-label">Deal forfeit for {loser.name}</span>
                  </button>
                  <button
                    type="button"
                    id="btn-carrot-next"
                    className="btn btn-secondary"
                    onClick={onContinueAfterReveal}
                  >
                    <span className="btn-label">
                      {funModes.groupVote ? "Skip forfeit & vote" : "Skip forfeit & next duel"}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  id="btn-carrot-next"
                  className="btn btn-primary"
                  onClick={onContinueAfterReveal}
                >
                  <span className="btn-label">
                    {funModes.groupVote ? "Vote on that bluff" : "Next duel"}
                  </span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-open-all"
              className="btn btn-primary btn-block"
              onClick={onOpenAllBoxes}
            >
              <span className="btn-label">
                {openedCount === 1 ? "Pop remaining lid open" : "Pop both lids open"}
              </span>
            </button>
          </div>
        )}
      </motion.article>
    );
  };

  return (
    <div className="deck-slot">
      <AnimatePresence mode="wait">{renderCard()}</AnimatePresence>
    </div>
  );
}

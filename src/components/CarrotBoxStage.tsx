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
import { VoteCard } from "./VoteCard";

interface CarrotBoxStageProps {
  players: readonly Player[];
  carrotState: CarrotBoxState | null;
  carrotTimerSeconds: CarrotTimerSeconds;
  currentPenalty: PenaltyItem | null;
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

function MysteryBoxIcon({ tone }: { tone: "cobalt" | "emerald" }) {
  const boxFill = tone === "cobalt" ? "#DBEAFE" : "#D1FAE5";
  const lidFill = tone === "cobalt" ? "var(--cobalt)" : "var(--emerald)";
  return (
    <svg
      className="carrot-box-svg"
      width="76"
      height="76"
      viewBox="0 0 76 76"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="11"
        y="28"
        width="54"
        height="39"
        rx="6"
        fill={boxFill}
        stroke="#18181B"
        strokeWidth="2.6"
      />
      <rect
        x="32"
        y="28"
        width="12"
        height="39"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.2"
      />
      <rect
        x="7"
        y="17"
        width="62"
        height="14"
        rx="5"
        fill={lidFill}
        stroke="#18181B"
        strokeWidth="2.6"
      />
      <path
        d="M38 17 C31 8 20 10 24 17 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M38 17 C45 8 56 10 52 17 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="48" r="10.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.2" />
      <text
        x="38"
        y="52"
        textAnchor="middle"
        fill="#18181B"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="14"
      >
        ?
      </text>
    </svg>
  );
}

function CarrotRevealIcon() {
  return (
    <svg
      className="carrot-reveal-svg"
      width="92"
      height="92"
      viewBox="0 0 92 92"
      fill="none"
      aria-hidden="true"
    >
      <path d="M18 22 L12 16" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M74 22 L80 16" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 11 L46 5" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />

      <rect
        x="15"
        y="48"
        width="62"
        height="35"
        rx="6"
        fill="#FEF3C7"
        stroke="#18181B"
        strokeWidth="2.6"
      />
      <path
        d="M15 48 L6 37 L29 41 L32 48 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M77 48 L86 37 L63 41 L60 48 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      <path
        d="M46 31 C40 20 32 16 29 22 C27 26 35 30 43 32"
        fill="#10B981"
        stroke="#18181B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M46 31 C46 17 41 12 46 12 C51 12 46 17 46 31"
        fill="#047857"
        stroke="#18181B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M46 31 C52 20 60 16 63 22 C65 26 57 30 49 32"
        fill="#10B981"
        stroke="#18181B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      <path
        d="M35 35 C35 30 57 30 57 35 L49 71 C48 75 44 75 43 71 Z"
        fill="#F97316"
        stroke="#18181B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M39 43 L45 43" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
      <path d="M46 52 L52 52" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 60 L47 60" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />

      <rect
        x="15"
        y="65"
        width="62"
        height="18"
        rx="4"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.6"
      />
    </svg>
  );
}

function EmptyBoxIcon() {
  return (
    <svg
      className="carrot-reveal-svg"
      width="92"
      height="92"
      viewBox="0 0 92 92"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 32 C37 25 46 25 49 30 C51 33 48 37 44 36"
        stroke="var(--text-muted)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M55 26 C59 23 64 25 63 29"
        stroke="var(--text-muted)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      <rect
        x="15"
        y="46"
        width="62"
        height="37"
        rx="6"
        fill="var(--bg-subtle)"
        stroke="#18181B"
        strokeWidth="2.6"
      />
      <path d="M17 48 L75 48 L67 62 L25 62 Z" fill="rgba(24, 24, 27, 0.16)" />
      <path
        d="M15 46 L6 36 L29 40 L32 46 Z"
        fill="var(--bg-card)"
        stroke="#18181B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M77 46 L86 36 L63 40 L60 46 Z"
        fill="var(--bg-card)"
        stroke="#18181B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect
        x="15"
        y="61"
        width="62"
        height="22"
        rx="4"
        fill="var(--bg-card)"
        stroke="#18181B"
        strokeWidth="2.6"
      />
      <text
        x="46"
        y="76"
        textAnchor="middle"
        fill="var(--text-muted)"
        fontFamily="var(--font-body)"
        fontWeight="800"
        fontSize="10"
        letterSpacing="0.08em"
      >
        EMPTY
      </text>
    </svg>
  );
}

export function CarrotBoxStage({
  players,
  carrotState,
  carrotTimerSeconds,
  currentPenalty,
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
  const blufferHasCarrotAtStart = carrotState?.carrotInitialBox === "bluffer";
  const blufferWon = Boolean(carrotState && carrotState.finalCarrotHolder === "bluffer");
  const boxesSwapped = Boolean(carrotState?.boxesSwapped);
  const swapCount = carrotState?.swapCount ?? 0;
  const swapperChoseSwap = Boolean(carrotState?.swapperChoseSwap);
  const openedBoxes = carrotState?.openedBoxes ?? { bluffer: false, swapper: false };

  const cardKey = awaitingVote
    ? `carrot-vote-${carrotState?.duelNumber ?? 0}`
    : currentPenalty
      ? `carrot-penalty-${currentPenalty.id}`
      : isSpinning
        ? "carrot-spinning"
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
          className="card card-prompt card-penalty"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Empty Box Forfeit / {currentPenalty.type === "physical" ? "Physical" : "Spoken"}
            </span>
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
              : "Spin the twin wheel to assign both boxes"}
          </h2>

          <div className="carrot-boxes-arena" aria-hidden="true">
            <div className="mystery-box-tile is-bluffer">
              <MysteryBoxIcon tone="cobalt" />
              <span className="mystery-box-title">Box A</span>
              <span className="mystery-box-sub">Inner ring peeks</span>
            </div>
            <div className="mystery-box-tile is-swapper">
              <MysteryBoxIcon tone="emerald" />
              <span className="mystery-box-title">Box B</span>
              <span className="mystery-box-sub">Outer ring decides</span>
            </div>
          </div>

          <p className="status-copy">
            Only the Bluffer peeks inside Box A. Then the Bluff Clock starts ({carrotTimerSeconds}s)
            so you can debate and swap sealed boxes freely until time ends, then open the boxes to
            see who won!
          </p>
        </motion.article>
      );
    }

    if (phase === "peek-guard") {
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
              Duel {carrotState.duelNumber} / Step 1: Private box peek
            </span>
          </div>

          <div className="carrot-matchup-row">
            <span className="role-pill is-bluffer">Bluffer: {bluffer.name}</span>
            <span className="matchup-vs" aria-hidden="true">
              vs
            </span>
            <span className="role-pill is-swapper">Swapper: {swapper.name}</span>
          </div>

          <div className="carrot-peek-banner">
            <MysteryBoxIcon tone="cobalt" />
            <div>
              <h2 className="carrot-peek-title">Pass the screen to {bluffer.name}</h2>
              <p className="status-copy">
                <strong>{swapper.name}</strong> and everyone else, look away! Only{" "}
                <strong>{bluffer.name}</strong> may peek inside Box A.
              </p>
            </div>
          </div>

          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-peek"
              className="btn btn-cobalt"
              onClick={onOpenPeek}
            >
              <span className="btn-label">Peek inside my box</span>
            </button>
          </div>
        </motion.article>
      );
    }

    if (phase === "peek-open") {
      return (
        <motion.article
          key={cardKey}
          id="carrot-stage-card"
          className={`card card-prompt ${blufferHasCarrotAtStart ? "card-carrot-winner" : "card-carrot-empty"}`}
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Private Peek for {bluffer.name} / Keep it secret
            </span>
          </div>

          <div className="carrot-secret-reveal">
            {blufferHasCarrotAtStart ? <CarrotRevealIcon /> : <EmptyBoxIcon />}
            <h2 className="carrot-secret-heading">
              {blufferHasCarrotAtStart ? "YOU HAVE THE CARROT!" : "YOUR BOX IS EMPTY!"}
            </h2>
            <p className="status-copy">
              {blufferHasCarrotAtStart
                ? `Keep a straight face and convince ${swapper.name} NOT to swap before the clock runs out!`
                : `Sell the lie! Convince ${swapper.name} you have the carrot so they SWAP boxes before time ends.`}
            </p>
          </div>

          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-hide"
              className="btn btn-primary"
              onClick={onClosePeek}
            >
              <span className="btn-label">
                Close lid &amp; start {carrotTimerSeconds}s Bluff Clock
              </span>
            </button>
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
              : { duration: 0.42, ease: EASE_EDITORIAL }
          }
          className="mystery-box-tile is-bluffer"
        >
          <MysteryBoxIcon tone="cobalt" />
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
              : { duration: 0.42, ease: EASE_EDITORIAL }
          }
          className="mystery-box-tile is-swapper"
        >
          <MysteryBoxIcon tone="emerald" />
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

          <p className="player-turn-cue">
            <strong>{bluffer.name}</strong> defends Box A live. <strong>{swapper.name}</strong>,
            swap or switch back as many times as you like until time runs out! Boxes stay sealed
            until 0s.
          </p>

          <div className="carrot-boxes-arena">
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
                ? `Boxes swapped (${swapper.name} holds Box A, still sealed)`
                : `Original boxes (${swapper.name} holds Box B, still sealed)`}
            </span>
            {swapCount > 0 ? (
              <span className="tabular-meta">
                {swapCount} {swapCount === 1 ? "swap" : "swaps"}
              </span>
            ) : null}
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
        </motion.article>
      );
    }

    if (phase === "unbox") {
      const blufferBoxTone: "cobalt" | "emerald" = swapperChoseSwap ? "emerald" : "cobalt";
      const swapperBoxTone: "cobalt" | "emerald" = swapperChoseSwap ? "cobalt" : "emerald";
      const blufferBoxLabel = swapperChoseSwap ? "Box B" : "Box A";
      const swapperBoxLabel = swapperChoseSwap ? "Box A" : "Box B";
      const blufferHasCarrot = carrotState.finalCarrotHolder === "bluffer";
      const swapperHasCarrot = carrotState.finalCarrotHolder === "swapper";
      const openedCount = (openedBoxes.bluffer ? 1 : 0) + (openedBoxes.swapper ? 1 : 0);

      return (
        <motion.article
          key={cardKey}
          id="carrot-stage-card"
          className="card card-prompt card-carrot-locked"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Duel {carrotState.duelNumber} / Step 3: Time's up! Open the boxes
            </span>
          </div>

          <div className="carrot-lock-banner">
            <h2 className="carrot-peek-title">Boxes locked! Tap to open</h2>
            <p className="status-copy">
              Final choice:{" "}
              <strong>
                {swapperChoseSwap
                  ? `${swapper.name} swapped for Box A`
                  : `${swapper.name} kept Box B`}
              </strong>
              . Open either sealed box first for suspense, or open both together to reveal the
              winner!
            </p>
          </div>

          <div className="carrot-boxes-arena">
            {openedBoxes.bluffer ? (
              <motion.div
                className={`mystery-box-tile is-reveal-card ${blufferHasCarrot ? "has-carrot" : "is-empty"}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
              >
                {blufferHasCarrot ? <CarrotRevealIcon /> : <EmptyBoxIcon />}
                <span className="mystery-box-title">{bluffer.name}</span>
                <span className="mystery-box-sub">
                  {blufferHasCarrot ? "CARROT FOUND!" : "Empty box!"}
                </span>
              </motion.div>
            ) : (
              <button
                type="button"
                id="btn-unbox-bluffer"
                className={`mystery-box-tile mystery-box-btn ${blufferBoxTone === "cobalt" ? "is-bluffer" : "is-swapper"}`}
                onClick={() => onOpenBox("bluffer")}
              >
                <MysteryBoxIcon tone={blufferBoxTone} />
                <span className="mystery-box-title">
                  {bluffer.name} ({blufferBoxLabel})
                </span>
                <span className="unbox-tap-badge">
                  {openedCount === 1 ? "Tap to open last box" : "Tap to open"}
                </span>
              </button>
            )}

            {openedBoxes.swapper ? (
              <motion.div
                className={`mystery-box-tile is-reveal-card ${swapperHasCarrot ? "has-carrot" : "is-empty"}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
              >
                {swapperHasCarrot ? <CarrotRevealIcon /> : <EmptyBoxIcon />}
                <span className="mystery-box-title">{swapper.name}</span>
                <span className="mystery-box-sub">
                  {swapperHasCarrot ? "CARROT FOUND!" : "Empty box!"}
                </span>
              </motion.div>
            ) : (
              <button
                type="button"
                id="btn-unbox-swapper"
                className={`mystery-box-tile mystery-box-btn ${swapperBoxTone === "cobalt" ? "is-bluffer" : "is-swapper"}`}
                onClick={() => onOpenBox("swapper")}
              >
                <MysteryBoxIcon tone={swapperBoxTone} />
                <span className="mystery-box-title">
                  {swapper.name} ({swapperBoxLabel})
                </span>
                <span className="unbox-tap-badge">
                  {openedCount === 1 ? "Tap to open last box" : "Tap to open"}
                </span>
              </button>
            )}
          </div>

          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-open-all"
              className="btn btn-primary btn-block"
              onClick={onOpenAllBoxes}
            >
              <span className="btn-label">
                {openedCount === 1 ? "Open remaining box" : "Open both boxes"}
              </span>
            </button>
          </div>
        </motion.article>
      );
    }

    // Phase: "reveal"
    const blufferFinalHasCarrot = carrotState.finalCarrotHolder === "bluffer";
    const swapperFinalHasCarrot = carrotState.finalCarrotHolder === "swapper";

    return (
      <motion.article
        key={cardKey}
        id="carrot-stage-card"
        className="card card-prompt card-carrot-winner"
        aria-live="polite"
        {...cardMotion}
      >
        <div className="prompt-header">
          <span className="prompt-meta">
            Duel {carrotState.duelNumber} / Boxes opened (
            {swapperChoseSwap ? "Swapped!" : "Kept original boxes"})
          </span>
        </div>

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

        <div className="carrot-boxes-arena is-revealed">
          <motion.div
            className={`mystery-box-tile is-reveal-card ${blufferFinalHasCarrot ? "has-carrot" : "is-empty"}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            {blufferFinalHasCarrot ? <CarrotRevealIcon /> : <EmptyBoxIcon />}
            <span className="mystery-box-title">{bluffer.name}</span>
            <span className="mystery-box-sub">
              {blufferFinalHasCarrot ? "Carrot winner (+1)" : "Empty box"}
            </span>
          </motion.div>

          <motion.div
            className={`mystery-box-tile is-reveal-card ${swapperFinalHasCarrot ? "has-carrot" : "is-empty"}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            {swapperFinalHasCarrot ? <CarrotRevealIcon /> : <EmptyBoxIcon />}
            <span className="mystery-box-title">{swapper.name}</span>
            <span className="mystery-box-sub">
              {swapperFinalHasCarrot ? "Carrot winner (+1)" : "Empty box"}
            </span>
          </motion.div>
        </div>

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
      </motion.article>
    );
  };

  return (
    <div className="deck-slot">
      <AnimatePresence mode="wait">{renderCard()}</AnimatePresence>
    </div>
  );
}

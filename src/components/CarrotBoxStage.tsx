import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  CarrotBoxState,
  FunModesConfig,
  PenaltyItem,
  Player,
  VoteCounts
} from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { TimerRing } from "./TimerRing";
import { VoteCard } from "./VoteCard";

interface CarrotBoxStageProps {
  players: readonly Player[];
  carrotState: CarrotBoxState | null;
  currentPenalty: PenaltyItem | null;
  awaitingVote: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  onOpenPeek: () => void;
  onClosePeek: () => void;
  onDrawBluffSpark: (role: "bluffer" | "swapper") => void;
  onClearBluffSpark: () => void;
  onChooseKeepOrSwap: (swap: boolean) => void;
  onDealForfeit: () => void;
  onContinueAfterReveal: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onSwapPenalty: () => void;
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
      {/* Box body */}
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
      {/* Vertical ribbon */}
      <rect
        x="32"
        y="28"
        width="12"
        height="39"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.2"
      />
      {/* Sealed lid */}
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
      {/* Top bow */}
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
      {/* Center seal badge */}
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
      {/* Subtle gold gleam lines */}
      <path d="M18 22 L12 16" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M74 22 L80 16" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M46 11 L46 5" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />

      {/* Open box back */}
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
      {/* Open flaps */}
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

      {/* Carrot leafy top */}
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

      {/* Vibrant carrot body */}
      <path
        d="M35 35 C35 30 57 30 57 35 L49 71 C48 75 44 75 43 71 Z"
        fill="#F97316"
        stroke="#18181B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Carrot ridge accents */}
      <path d="M39 43 L45 43" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
      <path d="M46 52 L52 52" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
      <path d="M41 60 L47 60" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />

      {/* Front box rim lip */}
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
      {/* Playful empty breeze swirls */}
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

      {/* Open box interior */}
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
      {/* Hollow shadow inside box */}
      <path
        d="M17 48 L75 48 L67 62 L25 62 Z"
        fill="rgba(24, 24, 27, 0.16)"
      />
      {/* Open flaps */}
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
      {/* Front box face */}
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
  currentPenalty,
  awaitingVote,
  isSpinning,
  penaltiesEnabled,
  funModes,
  onOpenPeek,
  onClosePeek,
  onDrawBluffSpark,
  onClearBluffSpark,
  onChooseKeepOrSwap,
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
  const swapperChoseSwap = Boolean(carrotState?.swapperChoseSwap);

  const cardKey = awaitingVote
    ? `carrot-vote-${carrotState?.duelNumber ?? 0}`
    : currentPenalty
      ? `carrot-penalty-${currentPenalty.id}`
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
            One box holds the secret carrot and the other is empty. Only the Bluffer gets to peek
            inside Box A before convincing the Swapper to keep or swap.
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
                ? `Keep a straight face and convince ${swapper.name} NOT to swap boxes (or pull a daring double bluff!).`
                : `Sell the lie! Convince ${swapper.name} that you have the carrot so they SWAP boxes with you.`}
            </p>
          </div>

          <div className="card-actions">
            <button
              type="button"
              id="btn-carrot-hide"
              className="btn btn-primary"
              onClick={onClosePeek}
            >
              <span className="btn-label">Close lid &amp; start bluffing</span>
            </button>
          </div>
        </motion.article>
      );
    }

    if (phase === "bluff") {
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
              Duel {carrotState.duelNumber} / Step 2: Bluff &amp; decide
            </span>
          </div>

          <div className="carrot-matchup-row">
            <span className="role-pill is-bluffer">Bluffer: {bluffer.name}</span>
            <span className="matchup-vs" aria-hidden="true">
              vs
            </span>
            <span className="role-pill is-swapper">Swapper: {swapper.name}</span>
          </div>

          <p className="player-turn-cue">
            <strong>{bluffer.name}</strong> has checked Box A and is defending it live.{" "}
            <strong>{swapper.name}</strong>, grill them and decide: keep Box B or swap for Box A?
          </p>

          <div className="carrot-boxes-arena">
            <div className="mystery-box-tile is-bluffer">
              <MysteryBoxIcon tone="cobalt" />
              <span className="mystery-box-title">Box A: {bluffer.name}</span>
              <span className="mystery-box-sub">Peeked secretly</span>
            </div>
            <div className="mystery-box-tile is-swapper">
              <MysteryBoxIcon tone="emerald" />
              <span className="mystery-box-title">Box B: {swapper.name}</span>
              <span className="mystery-box-sub">Unopened</span>
            </div>
          </div>

          {funModes.timer ? (
            <TimerRing
              key={`carrot-timer-${carrotState.duelNumber}`}
              resetKey={`carrot-timer-${carrotState.duelNumber}`}
              durationSeconds={funModes.timerSeconds}
              expiredMessage="Debate clock is up. Keep or swap boxes?"
            />
          ) : null}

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
              id="btn-carrot-keep"
              className="btn btn-emerald"
              onClick={() => onChooseKeepOrSwap(false)}
            >
              <span className="btn-label">Keep my box (Box B)</span>
            </button>
            <button
              type="button"
              id="btn-carrot-swap"
              className="btn btn-primary"
              onClick={() => onChooseKeepOrSwap(true)}
            >
              <span className="btn-label">Swap boxes (Take Box A)</span>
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
              ? `${swapper.name} chose to SWAP boxes. `
              : `${swapper.name} chose to KEEP Box B. `}
            {blufferWon
              ? `${bluffer.name} pulled off the bluff!`
              : `${swapper.name} saw right through ${bluffer.name}!`}
          </p>
        </div>

        <div className="carrot-boxes-arena is-revealed">
          <motion.div
            className={`mystery-box-tile is-reveal-card ${blufferFinalHasCarrot ? "has-carrot" : "is-empty"}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: swapperChoseSwap ? 72 : 0, scale: 0.94 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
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
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: swapperChoseSwap ? -72 : 0, scale: 0.94 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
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

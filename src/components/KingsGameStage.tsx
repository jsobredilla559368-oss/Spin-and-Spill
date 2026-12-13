import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  FunModesConfig,
  KingsGameState,
  PenaltyItem,
  Player,
  VoteCounts
} from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { PenaltyBadges } from "./PenaltyBadges";
import { TimerRing } from "./TimerRing";
import { VoteCard } from "./VoteCard";

interface KingsGameStageProps {
  players: readonly Player[];
  kingsState: KingsGameState | null;
  currentPenalty: PenaltyItem | null;
  remoteMode?: boolean;
  onlineMode?: boolean;
  myPlayerId?: string | null;
  myClientId?: string;
  onlineCount?: number;
  privateKingSlip?: {
    decreeNumber: number;
    slipId: string;
    role: "king" | "number";
    secretNumber: number | null;
  } | null;
  liveVotes?: LiveVoteState | null;
  canRevealVote?: boolean;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  awaitingVote: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  onPickSlip: (slipId: string) => void;
  onConfirmPeek: () => void;
  onEnterDecree: () => void;
  onToggleNumber: (secretNumber: number) => void;
  onDrawDareSpark: () => void;
  onClearDareSpark: () => void;
  onRevealCalled: () => void;
  onDareCompleted: () => void;
  onRefuse: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onSwapPenalty: () => void;
  onGoToSetup: () => void;
}

function CrownIcon() {
  return (
    <svg
      className="royal-crown-icon"
      width="40"
      height="32"
      viewBox="0 0 40 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 26 L2 9 L12 16 L20 4 L28 16 L38 9 L36 26 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect
        x="4"
        y="26"
        width="32"
        height="4"
        rx="2"
        fill="var(--accent)"
        stroke="#18181B"
        strokeWidth="2"
      />
      <circle cx="20" cy="4" r="2.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
    </svg>
  );
}

export function KingsGameStage({
  players,
  kingsState,
  currentPenalty,
  remoteMode = false,
  onlineMode = false,
  myPlayerId = null,
  myClientId = "",
  onlineCount = 0,
  privateKingSlip = null,
  liveVotes = null,
  canRevealVote = true,
  onCastOnlineVote,
  onRevealOnlineVote,
  awaitingVote,
  isSpinning,
  penaltiesEnabled,
  funModes,
  onPickSlip,
  onConfirmPeek,
  onEnterDecree,
  onToggleNumber,
  onDrawDareSpark,
  onClearDareSpark,
  onRevealCalled,
  onDareCompleted,
  onRefuse,
  onCompleteVote,
  onSkipVote,
  onPenaltyDone,
  onSwapPenalty,
  onGoToSetup
}: KingsGameStageProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!kingsState || players.length < 3) {
    return (
      <div className="deck-slot">
        <article id="kings-need-players-card" className="card card-prompt card-kings-gold">
          <p className="prompt-meta">The King's Game / Need 3+ players</p>
          <h2 className="question-text-static">Add one more friend to deal royal slips</h2>
          <p className="status-copy">
            The King's Game needs 1 King plus at least 2 numbered subjects (#1 and #2) so mystery
            dares stay unpredictable.
          </p>
          <div className="card-actions">
            <button
              type="button"
              id="btn-kings-add-player"
              className="btn btn-primary"
              onClick={onGoToSetup}
            >
              <span className="btn-label">Add a 3rd player</span>
            </button>
          </div>
        </article>
      </div>
    );
  }

  const currentDrawer =
    kingsState.currentDrawerId
      ? players.find(p => p.id === kingsState.currentDrawerId) ?? null
      : null;
  const nextDrawer =
    kingsState.drawPlayerIndex + 1 < players.length
      ? players[kingsState.drawPlayerIndex + 1]
      : null;
  const rawPeekingSlip = kingsState.peekingSlipId
    ? kingsState.slips.find(s => s.id === kingsState.peekingSlipId) ?? null
    : null;
  const matchingPrivateSlip =
    onlineMode && privateKingSlip && privateKingSlip.decreeNumber === kingsState.decreeNumber
      ? privateKingSlip
      : null;
  const peekingSlip =
    rawPeekingSlip &&
    matchingPrivateSlip &&
    rawPeekingSlip.id === matchingPrivateSlip.slipId &&
    rawPeekingSlip.secretNumber === null &&
    rawPeekingSlip.role !== "king"
      ? {
          ...rawPeekingSlip,
          role: matchingPrivateSlip.role,
          secretNumber: matchingPrivateSlip.secretNumber
        }
      : rawPeekingSlip;
  const kingPlayer = kingsState.kingPlayerId
    ? players.find(p => p.id === kingsState.kingPlayerId) ?? null
    : null;

  const revealedSubjects = kingsState.calledNumbers
    .map(num => {
      const slip = kingsState.slips.find(s => s.secretNumber === num);
      const holder = slip?.drawnByPlayerId
        ? players.find(p => p.id === slip.drawnByPlayerId) ?? null
        : null;
      return holder ? { number: num, player: holder } : null;
    })
    .filter((entry): entry is { number: number; player: Player } => entry !== null);

  const subjectNames =
    revealedSubjects.length > 0
      ? revealedSubjects.map(s => s.player.name).join(" & ")
      : "Called subjects";

  const drawnCount = kingsState.slips.filter(s => s.drawnByPlayerId !== null).length;
  const subjectNumbers = Array.from({ length: players.length - 1 }, (_, i) => i + 1);
  const rawPersonalSlip =
    onlineMode && myPlayerId
      ? kingsState.slips.find(s => s.drawnByPlayerId === myPlayerId) ?? null
      : null;
  const myPersonalSlip =
    rawPersonalSlip &&
    matchingPrivateSlip &&
    rawPersonalSlip.id === matchingPrivateSlip.slipId &&
    rawPersonalSlip.secretNumber === null &&
    rawPersonalSlip.role !== "king"
      ? {
          ...rawPersonalSlip,
          role: matchingPrivateSlip.role,
          secretNumber: matchingPrivateSlip.secretNumber
        }
      : rawPersonalSlip && (rawPersonalSlip.role === "king" || rawPersonalSlip.secretNumber !== null)
        ? rawPersonalSlip
        : null;
  const isMaskedFromPeek = Boolean(
    onlineMode && peekingSlip && currentDrawer && myPlayerId !== currentDrawer.id
  );

  const cardKey = awaitingVote
    ? `kings-vote-${kingsState.decreeNumber}`
    : currentPenalty
      ? `kings-penalty-${currentPenalty.id}`
      : kingsState.phase === "draw"
        ? peekingSlip
          ? `kings-peek-${peekingSlip.id}`
          : `kings-draw-${kingsState.decreeNumber}-${kingsState.drawPlayerIndex}`
        : `kings-${kingsState.phase}-${kingsState.decreeNumber}`;

  const enterMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: REDUCED_OPACITY_TRANSITION
      }
    : {
        initial: { opacity: 0, y: 16, scale: 0.95 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -10 },
        transition: SPRING_SNAPPY
      };

  return (
    <div className="deck-slot">
      {onlineMode && myPersonalSlip && !isMaskedFromPeek ? (
        <div id="kings-my-secret-pill" className="private-secret-banner" role="status">
          <span className="private-secret-tag">Private to your screen</span>
          <strong>
            {myPersonalSlip.role === "king"
              ? "You are THE KING!"
              : `Your secret number is #${myPersonalSlip.secretNumber}`}
          </strong>
        </div>
      ) : null}
      <AnimatePresence mode="wait" initial={false}>
        {awaitingVote ? (
          <VoteCard
            key={cardKey}
            speakerLabel={subjectNames}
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
        ) : currentPenalty ? (
          <motion.article
            key={cardKey}
            id="penalty-card"
            className={
              currentPenalty.tier === "doom"
                ? "card card-prompt card-penalty is-doom-grade"
                : "card card-prompt card-penalty"
            }
            {...enterMotion}
          >
            <div className="penalty-card-head">
              <p id="penalty-meta" className="prompt-meta">
                {currentPenalty.type === "physical" ? "Physical forfeit" : "Spoken forfeit"} /{" "}
                {subjectNames}
              </p>
              <PenaltyBadges penalty={currentPenalty} remoteMode={remoteMode} />
            </div>
            <p id="penalty-turn-line" className="turn-line">
              {subjectNames} refused the Royal Decree. Complete this harmless forfeit:
            </p>
            <h2 id="penalty-text" className="question-text-static">
              {currentPenalty.text}
            </h2>

            <div className="card-actions">
              <button
                type="button"
                id="btn-penalty-done"
                className="btn btn-gold"
                onClick={onPenaltyDone}
              >
                <span className="btn-label">Forfeit completed</span>
              </button>
              {currentPenalty.type === "physical" ? (
                <button
                  type="button"
                  id="btn-swap-penalty"
                  className="btn btn-secondary"
                  onClick={onSwapPenalty}
                >
                  <span className="btn-label">Swap for spoken forfeit</span>
                </button>
              ) : null}
            </div>
          </motion.article>
        ) : kingsState.phase === "draw" && peekingSlip && currentDrawer ? (
          isMaskedFromPeek ? (
            <motion.article
              key={`${cardKey}-masked`}
              id="kings-peek-masked-card"
              className="card card-prompt card-kings-draw"
              {...enterMotion}
            >
              <p className="prompt-meta">
                Private Draw ({drawnCount}/{players.length})
              </p>
              <h2 className="question-text-static">
                {currentDrawer.name} is peeking at their secret slip...
              </h2>
              <p className="status-copy">
                Only {currentDrawer.name}'s screen can see their role right now. Once they confirm,
                the next player draws automatically!
              </p>
            </motion.article>
          ) : (
            <motion.article
              key={cardKey}
              id="kings-peek-card"
              className={
                peekingSlip.role === "king"
                  ? "card card-prompt peek-reveal-card is-king"
                  : "card card-prompt peek-reveal-card is-number"
              }
              {...enterMotion}
            >
            <p className="prompt-meta">
              Private role for {currentDrawer.name} ({drawnCount}/{players.length})
            </p>

            {peekingSlip.role === "king" ? (
              <div className="peek-hero">
                <CrownIcon />
                <h2 className="peek-role-title">You are the King!</h2>
                <p className="status-copy">
                  Keep a straight face until everyone finishes drawing. You will command the table
                  next.
                </p>
              </div>
            ) : (
              <div className="peek-hero">
                <span className="peek-number-badge">#{peekingSlip.secretNumber}</span>
                <h2 className="peek-role-title">You are Number {peekingSlip.secretNumber}</h2>
                <p className="status-copy">
                  Memorize this number and keep it secret until the King calls it aloud.
                </p>
              </div>
            )}

            <div className="card-actions">
              <button
                type="button"
                id="btn-king-hide-pass"
                className="btn btn-primary btn-block"
                onClick={onConfirmPeek}
              >
                <span className="btn-label">
                  {onlineMode
                    ? nextDrawer
                      ? `Confirm & ready ${nextDrawer.name}`
                      : "Confirm & reveal who is King"
                    : nextDrawer
                      ? `Hide & pass to ${nextDrawer.name}`
                      : "Hide & reveal who is King"}
                </span>
              </button>
            </div>
          </motion.article>
          )
        ) : kingsState.phase === "draw" && currentDrawer ? (
          <motion.article
            key={cardKey}
            id="kings-draw-card"
            className="card card-prompt card-kings-draw"
            {...enterMotion}
          >
            <div className="section-row">
              <p className="prompt-meta">
                Step 1: Draw secret slips ({drawnCount}/{players.length})
              </p>
              <span className="tabular-meta">Decree #{kingsState.decreeNumber}</span>
            </div>

            <h2 className="question-text-static">Pass to {currentDrawer.name}</h2>
            <p className="status-copy">
              Make sure nobody else is looking, then tap any face-down royal slip below to peek at
              your secret role.
            </p>

            <div className="slip-grid" role="group" aria-label="Face-down royal slips">
              {kingsState.slips.map(slip => {
                const isTaken = slip.drawnByPlayerId !== null;
                return (
                  <button
                    key={slip.id}
                    type="button"
                    className={isTaken ? "royal-slip is-taken" : "royal-slip"}
                    disabled={isTaken}
                    aria-label={
                      isTaken
                        ? `Slip ${slip.slotNumber}, already drawn`
                        : `Draw face-down slip ${slip.slotNumber}`
                    }
                    onClick={() => onPickSlip(slip.id)}
                  >
                    <span className="royal-slip-num">
                      {String(slip.slotNumber).padStart(2, "0")}
                    </span>
                    <span className="royal-slip-tag">{isTaken ? "Claimed" : "Tap to peek"}</span>
                  </button>
                );
              })}
            </div>
          </motion.article>
        ) : kingsState.phase === "king-reveal" && kingPlayer ? (
          <motion.article
            key={cardKey}
            id="kings-reveal-card"
            className="card card-prompt card-kings-gold"
            {...enterMotion}
          >
            <p className="prompt-meta">Step 2: All hail the King</p>
            <div className="peek-hero">
              <CrownIcon />
              <h2 className="peek-role-title">{kingPlayer.name} is the King!</h2>
              <p className="status-copy">
                Numbers #1 through #{players.length - 1} remain strictly secret. Hand the device to{" "}
                {kingPlayer.name} to command the table.
              </p>
            </div>
            <div className="card-actions">
              <button
                type="button"
                id="btn-king-start-decree"
                className="btn btn-primary btn-block"
                onClick={onEnterDecree}
              >
                <span className="btn-label">Issue the Royal Decree</span>
              </button>
            </div>
          </motion.article>
        ) : kingsState.phase === "decree" && kingPlayer ? (
          <motion.article
            key={cardKey}
            id="kings-decree-card"
            className="card card-prompt card-kings-gold"
            {...enterMotion}
          >
            <p className="prompt-meta">Step 3: King {kingPlayer.name}'s Decree</p>
            <h2 className="question-text-static">Call secret numbers &amp; speak your dare</h2>
            <p className="status-copy">
              Tap one or more secret numbers below (or spin the Secret Numbers Wheel) before
              revealing who holds them.
            </p>

            <div className="number-caller-grid" role="group" aria-label="Secret numbers to call">
              {subjectNumbers.map(num => {
                const selected = kingsState.calledNumbers.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    id={`btn-call-num-${num}`}
                    className="number-chip-btn"
                    aria-pressed={selected}
                    disabled={isSpinning}
                    onClick={() => onToggleNumber(num)}
                  >
                    <span className="btn-label">#{num}</span>
                  </button>
                );
              })}
            </div>

            <div className="dare-spark-block">
              <div className="dare-spark-actions">
                <button
                  type="button"
                  id="btn-king-spark"
                  className="control-pill"
                  disabled={isSpinning}
                  onClick={onDrawDareSpark}
                >
                  <span className="btn-label">
                    {kingsState.formattedDareSpark ? "Another dare idea" : "Need a dare idea?"}
                  </span>
                </button>
                {kingsState.formattedDareSpark ? (
                  <button
                    type="button"
                    id="btn-king-spark-clear"
                    className="control-pill"
                    disabled={isSpinning}
                    onClick={onClearDareSpark}
                  >
                    <span className="btn-label">Clear idea</span>
                  </button>
                ) : null}
              </div>

              {kingsState.formattedDareSpark ? (
                <div id="king-spark-banner" className="dare-spark-box" role="status">
                  <span className="small-caps-label">
                    Optional inspiration ({kingsState.currentDareSpark?.category})
                  </span>
                  <p className="dare-spark-text">{kingsState.formattedDareSpark}</p>
                </div>
              ) : null}
            </div>

            <div className="card-actions">
              <button
                type="button"
                id="btn-king-reveal-called"
                className="btn btn-primary btn-block"
                disabled={kingsState.calledNumbers.length === 0 || isSpinning}
                onClick={onRevealCalled}
              >
                <span className="btn-label">
                  {kingsState.calledNumbers.length === 0
                    ? "Pick at least 1 number to reveal"
                    : `Reveal ${kingsState.calledNumbers.map(n => `#${n}`).join(" & ")}`}
                </span>
              </button>
            </div>
          </motion.article>
        ) : (
          <motion.article
            key={cardKey}
            id="kings-act-card"
            className="card card-prompt card-kings-act"
            {...enterMotion}
          >
            {funModes.timer ? (
              <TimerRing durationSeconds={funModes.timerSeconds} resetKey={cardKey} />
            ) : null}

            <p className="prompt-meta">
              Step 4: Reveal &amp; Act · King {kingPlayer?.name ?? "Royal"}
            </p>

            <div className="revealed-subjects-grid" aria-label="Revealed players">
              {revealedSubjects.map((item, idx) => (
                <motion.div
                  key={item.number}
                  className="revealed-subject-card"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, rotateX: -20, y: 10 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? REDUCED_OPACITY_TRANSITION
                      : { ...SPRING_SNAPPY, delay: idx * 0.08 }
                  }
                >
                  <span className="revealed-num-pill">Number #{item.number}</span>
                  <span className="revealed-player-name">{item.player.name}</span>
                </motion.div>
              ))}
            </div>

            <h2 className="question-text-static">
              {kingsState.formattedDareSpark
                ? kingsState.formattedDareSpark
                : `${subjectNames}, complete King ${kingPlayer?.name ?? "the King"}'s dare!`}
            </h2>

            <p className="status-copy">
              Once finished, collect the slips and deal fresh roles for the next King.
            </p>

            <div className="card-actions">
              <button
                type="button"
                id="btn-king-done"
                className="btn btn-primary"
                onClick={onDareCompleted}
              >
                <span className="btn-label">Dare completed</span>
              </button>
              <button
                type="button"
                id="btn-king-refuse"
                className="btn btn-gold"
                onClick={onRefuse}
              >
                <span className="btn-label">
                  {penaltiesEnabled ? "Refuse (forfeit)" : "Refuse (skip)"}
                </span>
              </button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}

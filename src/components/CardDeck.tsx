import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  ChallengeItem,
  FunModesConfig,
  GameMode,
  PenaltyItem,
  Player,
  PronounSet,
  QuestionItem,
  TruthOrDareChoice,
  VoteCounts,
  WildcardCardItem,
  WildcardKind,
  WildcardTurnState
} from "../engine/gameEngine";
import {
  EASE_EDITORIAL,
  REDUCED_OPACITY_TRANSITION,
  SPRING_SNAPPY,
  splitIntoLines
} from "../motion/presets";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { PenaltyBadges } from "./PenaltyBadges";
import { TimerRing } from "./TimerRing";
import { VoteCard } from "./VoteCard";
import { WildcardCasinoStage } from "./WildcardCasinoStage";

interface CardDeckProps {
  gameMode: GameMode;
  players: readonly Player[];
  activePlayer: Player | null;
  activeAsker: Player | null;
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
  remoteMode?: boolean;
  onlineMode?: boolean;
  myClientId?: string;
  onlineCount?: number;
  liveVotes?: LiveVoteState | null;
  canRevealVote?: boolean;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  awaitingVote: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  onChooseTruthOrDare: (choice: TruthOrDareChoice) => void;
  onTruthOrDareCompleted: (choice: TruthOrDareChoice) => void;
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

export function CardDeck({
  gameMode,
  players,
  activePlayer,
  activeAsker,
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
  remoteMode = false,
  onlineMode = false,
  myClientId = "",
  onlineCount = 0,
  liveVotes = null,
  canRevealVote = true,
  onCastOnlineVote,
  onRevealOnlineVote,
  awaitingVote,
  isSpinning,
  penaltiesEnabled,
  funModes,
  onChooseTruthOrDare,
  onTruthOrDareCompleted,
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
}: CardDeckProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTod = gameMode === "truth-or-dare";
  const [deflectPickerOpen, setDeflectPickerOpen] = useState(false);

  useEffect(() => {
    setDeflectPickerOpen(false);
  }, [activePlayer?.id, currentQuestion?.id, currentChallenge?.id, currentPenalty?.id, isSpinning]);

  const deflectTargets = useMemo(
    () => (activePlayer ? players.filter(p => p.id !== activePlayer.id) : []),
    [players, activePlayer]
  );
  const canUseDeflect = Boolean(
    !isTod && activePlayer && activePlayer.deflects > 0 && deflectTargets.length > 0
  );

  const hasCasinoWildcard = Boolean(
    !isTod && wildcardState && wildcardState.phase !== "resolved" && !isSpinning
  );
  const hasPassChooser = Boolean(!hasCasinoWildcard && pendingPassFrom && !isSpinning);
  const hasPenalty = Boolean(!hasCasinoWildcard && currentPenalty && !isSpinning);
  const hasTodActive = Boolean(
    isTod && activePlayer && activeAsker && truthOrDareChoice && !hasPenalty && !awaitingVote && !isSpinning
  );
  const hasTodChoice = Boolean(
    isTod && activePlayer && activeAsker && !truthOrDareChoice && !hasPenalty && !awaitingVote && !isSpinning
  );
  const hasChallenge = Boolean(
    !isTod && !hasCasinoWildcard && currentChallenge && activePlayer && !hasPenalty && !awaitingVote && !isSpinning
  );
  const hasQuestion = Boolean(
    !isTod && !hasCasinoWildcard && currentQuestion && !hasPenalty && !hasChallenge && !awaitingVote && !isSpinning
  );

  const cardKey = hasCasinoWildcard
    ? `casino-${wildcardState!.sequenceNumber}-${wildcardState!.phase === "victim-pick" ? "pick" : "felt"}`
    : hasPassChooser
      ? `pass-${pendingPassFrom!.id}`
      : awaitingVote
        ? `vote-${activePlayer?.id ?? "group"}`
        : hasPenalty
          ? `penalty-${currentPenalty!.id}-${penaltiesRemaining}`
          : hasTodActive
            ? `tod-active-${activeAsker!.id}-${activePlayer!.id}-${truthOrDareChoice}`
            : hasTodChoice
              ? `tod-choice-${activeAsker!.id}-${activePlayer!.id}`
              : hasChallenge
                ? `challenge-${currentChallenge!.id}`
                : hasQuestion
                  ? `question-${currentQuestion!.id}-${doubleRemaining}`
                  : isSpinning
                    ? `spinning-${gameMode}`
                    : `idle-${gameMode}`;

  const activePromptText = hasChallenge
    ? currentChallenge!.text
    : hasQuestion
      ? currentQuestion!.text
      : "";

  const promptLines = useMemo(
    () => (activePromptText ? splitIntoLines(activePromptText, 34) : []),
    [activePromptText]
  );

  const isGroupQuestion = activeWildcard === "group-question" && !activePlayer;

  const questionStep = Math.max(1, questionTotal - doubleRemaining);
  const penaltyStep = Math.max(1, penaltyTotal - penaltiesRemaining);

  const questionMetaLabel = useMemo(() => {
    if (!currentQuestion) return "";
    if (questionTotal > 1) {
      const label = questionTotal === 4 ? "UNO +4 Hot Seat" : "Double Question";
      return `${label} (${questionStep} of ${questionTotal}) / ${currentQuestion.level} / ${currentQuestion.category}`;
    }
    if (activeWildcard === "group-question") {
      return `All-In Table Question / ${currentQuestion.level} / ${currentQuestion.category}`;
    }
    if (activeWildcard === "swap-level") {
      return `Level Shifted / ${currentQuestion.level} / ${currentQuestion.category}`;
    }
    return `${currentQuestion.level} / ${currentQuestion.category}`;
  }, [activeWildcard, currentQuestion, questionStep, questionTotal]);

  const turnLineText = useMemo(() => {
    if (isGroupQuestion) {
      return "Everyone at the table takes a turn answering this one:";
    }
    if (activePlayer && activePronouns) {
      return `${activePlayer.name}'s turn. Ask ${activePronouns.object} this question:`;
    }
    return "";
  }, [isGroupQuestion, activePlayer, activePronouns]);

  return (
    <div className="deck-slot">
      <AnimatePresence mode="wait" initial={false}>
        {hasCasinoWildcard && wildcardState ? (
          <WildcardCasinoStage
            key={cardKey}
            players={players}
            wildcardState={wildcardState}
            penaltiesEnabled={penaltiesEnabled}
            onFlipCard={onFlipWildcard}
            onResolveCard={onResolveWildcard}
            onAssignVictim={onAssignWildcardVictim}
            onUseShield={onUseShield}
          />
        ) : hasPassChooser ? (
          <motion.article
            key={cardKey}
            id="pass-chooser-card"
            className="card card-prompt card-penalty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.7, ease: EASE_EDITORIAL }
            }
          >
            <p className="prompt-meta">Wildcard / Pass to a Friend</p>
            <h2 className="question-text-static">
              {pendingPassFrom!.name} landed on Pass. Choose who answers next:
            </h2>
            <div className="pass-picker-grid">
              {players.map(friend => (
                <button
                  key={friend.id}
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onAssignPassedPlayer(friend.id)}
                >
                  <span className="btn-label">
                    {friend.id === pendingPassFrom!.id ? `${friend.name} (self)` : friend.name}
                  </span>
                </button>
              ))}
            </div>
          </motion.article>
        ) : awaitingVote ? (
          <VoteCard
            key={cardKey}
            speakerLabel={activePlayer ? activePlayer.name : "The whole table"}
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
        ) : hasPenalty ? (
          <motion.article
            key={cardKey}
            id="penalty-card"
            className={
              currentPenalty!.tier === "doom"
                ? "card card-prompt card-penalty is-doom-grade"
                : "card card-prompt card-penalty"
            }
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            <div className="penalty-card-head">
              <p id="penalty-meta" className="prompt-meta">
                {penaltyTotal > 1
                  ? `Double Doom Forfeit (${penaltyStep} of ${penaltyTotal}) / ${currentPenalty!.type === "physical" ? "Physical" : "Spoken"}`
                  : `${currentPenalty!.type === "physical" ? "Physical forfeit" : "Spoken forfeit"} / ${activePlayer ? activePlayer.name : "Group"}`}
              </p>
              <PenaltyBadges penalty={currentPenalty!} remoteMode={remoteMode} />
            </div>
            {wildcardNote ? (
              <div className="wildcard-note-pill is-doom">{wildcardNote}</div>
            ) : null}
            <p id="penalty-turn-line" className="turn-line">
              {activePlayer && activePronouns
                ? isTod
                  ? `${activePlayer.name} refused the ${truthOrDareChoice ?? "prompt"}. Here is ${activePronouns.possessive} harmless forfeit:`
                  : `${activePlayer.name} faces a lighthearted penalty:`
                : "Here is a harmless penalty for the table:"}
            </p>
            <h2 id="penalty-text" className="question-text-static">
              {currentPenalty!.text}
            </h2>

            <div className="card-actions">
              {penaltiesRemaining > 0 ? (
                <button
                  type="button"
                  id="btn-penalty-next"
                  className="btn btn-primary"
                  onClick={onNextMultiPenalty}
                >
                  <span className="btn-label">
                    Next forfeit ({penaltyStep + 1} of {penaltyTotal})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  id="btn-penalty-done"
                  className="btn btn-gold"
                  onClick={onPenaltyDone}
                >
                  <span className="btn-label">
                    {isTod ? "Forfeit completed" : "Penalty completed"}
                  </span>
                </button>
              )}
              {!isTod && activePlayer && activePlayer.shields > 0 ? (
                <button
                  type="button"
                  id="btn-penalty-shield"
                  className="btn btn-gold"
                  onClick={onUseShield}
                >
                  <span className="btn-label">Use Golden Shield (Block!)</span>
                </button>
              ) : null}
              {currentPenalty!.type === "physical" ? (
                <button
                  type="button"
                  id="btn-swap-penalty"
                  className="btn btn-secondary"
                  onClick={onSwapPenalty}
                >
                  <span className="btn-label">
                    {isTod ? "Swap for spoken forfeit" : "Swap for spoken penalty"}
                  </span>
                </button>
              ) : null}
            </div>
          </motion.article>
        ) : hasTodChoice ? (
          <motion.article
            key={cardKey}
            id="tod-choice-card"
            className="card card-prompt card-tod-choice"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            <p className="prompt-meta">Truth or Dare / Live pair</p>

            <div className="tod-pair-strip" aria-label="Selected pair">
              <div className="tod-pair-role is-asker-box">
                <span className="small-caps-label">Asker (inner ring)</span>
                <span className="tod-pair-name">{activeAsker!.name}</span>
              </div>
              <div className="tod-pair-role is-answerer-box">
                <span className="small-caps-label">Answerer (outer ring)</span>
                <span className="tod-pair-name">{activePlayer!.name}</span>
              </div>
            </div>

            <h2 className="question-text-static">
              {activePlayer!.name}, choose Truth or Dare
            </h2>
            <p className="status-copy">
              {activeAsker!.name} is asking this turn. Pick Truth or Dare to begin.
            </p>

            <div className="card-actions">
              <button
                type="button"
                id="btn-pick-truth"
                className="btn btn-cobalt"
                onClick={() => onChooseTruthOrDare("truth")}
              >
                <span className="btn-label">Truth</span>
              </button>
              <button
                type="button"
                id="btn-pick-dare"
                className="btn btn-primary"
                onClick={() => onChooseTruthOrDare("dare")}
              >
                <span className="btn-label">Dare</span>
              </button>
            </div>
          </motion.article>
        ) : hasTodActive ? (
          <motion.article
            key={cardKey}
            id="tod-active-card"
            className="card card-prompt card-tod-active"
            data-tod={truthOrDareChoice}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            {funModes.timer ? (
              <TimerRing durationSeconds={funModes.timerSeconds} resetKey={cardKey} />
            ) : null}

            <p id="tod-meta" className="prompt-meta">
              {truthOrDareChoice === "truth" ? "Truth" : "Dare"} / Live table
            </p>

            <div className="tod-pair-strip" aria-label="Active pair">
              <div className="tod-pair-role is-asker-box">
                <span className="small-caps-label">Asker</span>
                <span className="tod-pair-name">{activeAsker!.name}</span>
              </div>
              <div className="tod-pair-role is-answerer-box">
                <span className="small-caps-label">Answerer</span>
                <span className="tod-pair-name">{activePlayer!.name}</span>
              </div>
            </div>

            <p id="tod-turn-line" className="turn-line">
              {activeAsker!.name} {truthOrDareChoice === "truth" ? "asks" : "dares"}{" "}
              {activePlayer!.name}:
            </p>
            <h2 id="tod-prompt-heading" className="question-text-static">
              {truthOrDareChoice === "truth"
                ? `${activeAsker!.name}, ask ${activePlayer!.name} any truth.`
                : `${activeAsker!.name}, give ${activePlayer!.name} a clean dare.`}
            </h2>
            <p className="status-copy">
              Play it out live at the table, then mark how the turn finished.
            </p>

            <div className="card-actions">
              <button
                type="button"
                id="btn-tod-done"
                className={truthOrDareChoice === "truth" ? "btn btn-cobalt" : "btn btn-primary"}
                onClick={() => onTruthOrDareCompleted(truthOrDareChoice!)}
              >
                <span className="btn-label">
                  {truthOrDareChoice === "truth" ? "Truth answered" : "Dare completed"}
                </span>
              </button>
              <button
                type="button"
                id="btn-tod-refuse"
                className="btn btn-gold"
                onClick={onCantAnswer}
              >
                <span className="btn-label">
                  {penaltiesEnabled ? "Refuse (forfeit)" : "Refuse (skip)"}
                </span>
              </button>
              <button
                type="button"
                id="btn-tod-switch"
                className="btn btn-ghost"
                onClick={() =>
                  onChooseTruthOrDare(truthOrDareChoice === "truth" ? "dare" : "truth")
                }
              >
                <span className="btn-label">
                  {truthOrDareChoice === "truth" ? "Switch to Dare" : "Switch to Truth"}
                </span>
              </button>
            </div>
          </motion.article>
        ) : hasChallenge ? (
          <motion.article
            key={cardKey}
            id="challenge-card"
            className="card card-prompt card-challenge"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            {funModes.timer ? (
              <TimerRing durationSeconds={funModes.timerSeconds} resetKey={cardKey} />
            ) : null}

            <p id="challenge-meta" className="prompt-meta">
              Bonus challenge / {currentChallenge!.category}
            </p>
            <p id="challenge-turn-line" className="turn-line">
              {activePlayer!.name} drew a rare tabletop challenge:
            </p>
            <h2 id="challenge-text" className="question-lines">
              {promptLines.map((line, i) => (
                <motion.span
                  key={`${currentChallenge!.id}-line-${i}`}
                  className="question-line"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? REDUCED_OPACITY_TRANSITION
                      : { duration: 0.7, delay: 0.25 + i * 0.3, ease: EASE_EDITORIAL }
                  }
                >
                  {line}
                </motion.span>
              ))}
            </h2>

            <div className="card-actions">
              <button
                type="button"
                id="btn-challenge-done"
                className="btn btn-primary"
                onClick={onChallengeCompleted}
              >
                <span className="btn-label">Completed</span>
              </button>
              <button
                type="button"
                id="btn-cant-answer"
                className="btn btn-secondary"
                onClick={onCantAnswer}
              >
                <span className="btn-label">
                  {penaltiesEnabled ? "Can't do it (penalty)" : "Can't do it (skip)"}
                </span>
              </button>
              <button
                type="button"
                id="btn-switch-regular"
                className="btn btn-ghost"
                onClick={onSwitchChallengeToQuestion}
              >
                <span className="btn-label">Regular question</span>
              </button>
              {canUseDeflect ? (
                <button
                  type="button"
                  id="btn-challenge-deflect"
                  className="btn btn-cobalt"
                  onClick={() => setDeflectPickerOpen(prev => !prev)}
                >
                  <span className="btn-label">
                    {deflectPickerOpen
                      ? "Cancel Power Deflect"
                      : `Use Power Deflect (x${activePlayer!.deflects})`}
                  </span>
                </button>
              ) : null}
            </div>
            {deflectPickerOpen && canUseDeflect ? (
              <div id="power-deflect-picker" className="deflect-picker-box" role="region" aria-label="Choose Power Deflect target">
                <p className="deflect-picker-label">
                  Bounce this challenge onto a rival ({activePlayer!.name} stays safe):
                </p>
                <div className="pass-picker-grid">
                  {deflectTargets.map(friend => (
                    <button
                      key={friend.id}
                      type="button"
                      id={`btn-deflect-target-${friend.id}`}
                      className="btn btn-secondary"
                      onClick={() => {
                        setDeflectPickerOpen(false);
                        onUsePowerDeflect(friend.id);
                      }}
                    >
                      <span className="btn-label">{friend.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </motion.article>
        ) : hasQuestion ? (
          <motion.article
            key={cardKey}
            id="question-card"
            className="card card-prompt"
            data-level={currentQuestion!.level}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
          >
            {activeCurse?.forceTimerSeconds ? (
              <TimerRing
                durationSeconds={activeCurse.forceTimerSeconds}
                resetKey={`${cardKey}-curse`}
                expiredMessage="Speed Blitz clock is up! Wrap up your answer!"
              />
            ) : funModes.timer ? (
              <TimerRing durationSeconds={funModes.timerSeconds} resetKey={cardKey} />
            ) : null}

            <p id="question-meta" className="prompt-meta">
              {questionMetaLabel}
            </p>
            {wildcardNote ? (
              <div className="wildcard-note-pill">{wildcardNote}</div>
            ) : null}
            {activeCurse?.curseBanner ? (
              <div id="active-curse-banner" className="active-curse-banner" role="status">
                <span className="active-curse-kicker">
                  {activeCurse.indexCode} · Active Curse: {activeCurse.title}
                </span>
                <p className="active-curse-text">{activeCurse.curseBanner}</p>
              </div>
            ) : null}
            <p id="question-turn-line" className="turn-line">
              {turnLineText}
            </p>
            <h2 id="question-text" className="question-lines">
              {promptLines.map((line, i) => (
                <motion.span
                  key={`${currentQuestion!.id}-line-${i}`}
                  className="question-line"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? REDUCED_OPACITY_TRANSITION
                      : {
                          duration: 0.7,
                          delay: 0.25 + i * 0.3,
                          ease: EASE_EDITORIAL
                        }
                  }
                >
                  {line}
                </motion.span>
              ))}
            </h2>

            <div className="card-actions">
              {doubleRemaining > 0 ? (
                <button
                  type="button"
                  id="btn-next-double"
                  className="btn btn-primary"
                  onClick={onNextDoubleQuestion}
                >
                  <span className="btn-label">
                    Next question ({questionStep + 1} of {questionTotal})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  id="btn-answered"
                  className="btn btn-primary"
                  onClick={onAnswered}
                >
                  <span className="btn-label">Answered</span>
                </button>
              )}

              {activePlayer && activePlayer.shields > 0 ? (
                <button
                  type="button"
                  id="btn-question-shield"
                  className="btn btn-gold"
                  onClick={onUseShield}
                >
                  <span className="btn-label">Use Golden Shield (Skip)</span>
                </button>
              ) : null}

              {canUseDeflect ? (
                <button
                  type="button"
                  id="btn-question-deflect"
                  className="btn btn-cobalt"
                  onClick={() => setDeflectPickerOpen(prev => !prev)}
                >
                  <span className="btn-label">
                    {deflectPickerOpen
                      ? "Cancel Power Deflect"
                      : `Use Power Deflect (x${activePlayer!.deflects})`}
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                id="btn-cant-answer"
                className="btn btn-secondary"
                onClick={onCantAnswer}
              >
                <span className="btn-label">
                  {penaltiesEnabled ? "Can't answer (penalty)" : "Can't answer (skip)"}
                </span>
              </button>
              <button
                type="button"
                id="btn-new-question"
                className="btn btn-ghost"
                onClick={onNewQuestion}
              >
                <span className="btn-label">New question</span>
              </button>
            </div>
            {deflectPickerOpen && canUseDeflect ? (
              <div id="power-deflect-picker" className="deflect-picker-box" role="region" aria-label="Choose Power Deflect target">
                <p className="deflect-picker-label">
                  Bounce this question onto a rival ({activePlayer!.name} stays safe):
                </p>
                <div className="pass-picker-grid">
                  {deflectTargets.map(friend => (
                    <button
                      key={friend.id}
                      type="button"
                      id={`btn-deflect-target-${friend.id}`}
                      className="btn btn-secondary"
                      onClick={() => {
                        setDeflectPickerOpen(false);
                        onUsePowerDeflect(friend.id);
                      }}
                    >
                      <span className="btn-label">{friend.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </motion.article>
        ) : (
          <motion.article
            key={cardKey}
            id="idle-prompt-card"
            className="card card-prompt"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.85, ease: EASE_EDITORIAL }
            }
          >
            <p className="prompt-meta">
              {isSpinning
                ? isTod
                  ? "Spinning the twin wheel"
                  : "Spinning the wheel"
                : isTod
                  ? "Ready to pair"
                  : "Ready to deal"}
            </p>
            <h2 className="question-text-static">
              {isSpinning
                ? isTod
                  ? "Pairing who asks and who answers…"
                  : "Watching the brass pointer settle…"
                : isTod
                  ? "Spin the twin wheel to pair Asker and Answerer"
                  : "Spin the wheel to pick who answers next"}
            </h2>
            <p className="status-copy">
              {isTod
                ? "The inner ring picks who asks first, then the outer ring settles on who answers. No question cards are used."
                : "Every player holds an equal slice. Once everyone takes a turn, the round finishes with a summary."}
            </p>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}

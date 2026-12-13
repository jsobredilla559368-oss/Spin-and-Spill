import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  FunModesConfig,
  ImpressionPack,
  ImpressionState,
  PenaltyItem,
  Player,
  VoteCounts
} from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { buildYoutubeSceneSearchUrl } from "../utils/youtube";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { PenaltyBadges } from "./PenaltyBadges";
import { TimerRing } from "./TimerRing";
import { VoteCard } from "./VoteCard";

interface ImpressionalistStageProps {
  players: readonly Player[];
  impressionState: ImpressionState | null;
  selectedImpressionPack: ImpressionPack;
  activeImpressionPoolCount: number;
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
  onSnapClapper: () => void;
  onRecast: () => void;
  onDrawDirectorTwist: () => void;
  onClearDirectorTwist: () => void;
  onOscarWorthy: () => void;
  onCutForfeit: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onSwapPenalty: () => void;
}

function getActorInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function ClapperboardGraphic({
  sceneNumber,
  performerName,
  packLabel,
  interactive,
  onSnap
}: {
  sceneNumber: number;
  performerName: string;
  packLabel: string;
  interactive: boolean;
  onSnap?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const formattedScene = String(Math.max(1, sceneNumber)).padStart(2, "0");

  const boardBody = (
    <div className={interactive ? "clapperboard-stage is-interactive" : "clapperboard-stage is-preview"}>
      <motion.div
        className="clapper-top-arm"
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { rotate: interactive ? -14 : -8 }}
        animate={prefersReducedMotion ? { rotate: 0 } : { rotate: interactive ? -14 : -8 }}
        whileHover={interactive && !prefersReducedMotion ? { rotate: -19 } : undefined}
        whileTap={interactive && !prefersReducedMotion ? { rotate: 0 } : undefined}
        transition={SPRING_SNAPPY}
      >
        <span className="clapper-hinge-rivet" />
      </motion.div>
      <div className="clapper-base-bar" aria-hidden="true" />
      <div className="clapper-slate">
        <div className="clapper-slate-row is-header">
          <span className="clapper-field-label">PROD.</span>
          <span className="clapper-prod-title">THE IMPRESSIONALIST</span>
        </div>
        <div className="clapper-slate-grid">
          <div className="clapper-slate-cell">
            <span className="clapper-field-label">SCENE</span>
            <span className="clapper-field-value">{formattedScene}</span>
          </div>
          <div className="clapper-slate-cell">
            <span className="clapper-field-label">TAKE</span>
            <span className="clapper-field-value">01</span>
          </div>
          <div className="clapper-slate-cell is-wide">
            <span className="clapper-field-label">PACK</span>
            <span className="clapper-field-value is-compact">{packLabel}</span>
          </div>
        </div>
        <div className="clapper-slate-row is-star">
          <span className="clapper-field-label">STAR</span>
          <span className="clapper-star-name">{performerName}</span>
        </div>
      </div>
    </div>
  );

  if (!interactive || !onSnap) {
    return boardBody;
  }

  return (
    <button
      type="button"
      id="btn-impression-clapper"
      className="clapperboard-trigger"
      onClick={onSnap}
      aria-label={`Snap clapperboard to reveal ${performerName}'s movie role`}
    >
      {boardBody}
      <span className="clapper-tap-cue">Tap slate to snap &amp; reveal role</span>
    </button>
  );
}

export function ImpressionalistStage({
  players,
  impressionState,
  selectedImpressionPack,
  activeImpressionPoolCount,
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
  onSnapClapper,
  onRecast,
  onDrawDirectorTwist,
  onClearDirectorTwist,
  onOscarWorthy,
  onCutForfeit,
  onCompleteVote,
  onSkipVote,
  onPenaltyDone,
  onSwapPenalty
}: ImpressionalistStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [failedImageCardId, setFailedImageCardId] = useState<string | null>(null);

  const performer = impressionState?.performerId
    ? players.find(p => p.id === impressionState.performerId) ?? null
    : null;
  const phase = impressionState?.phase ?? "idle";
  const currentCard = impressionState?.currentCard ?? null;
  const currentTwist = impressionState?.currentDirectorTwist ?? null;

  const cardKey = awaitingVote
    ? `imp-vote-${impressionState?.sceneNumber ?? 0}`
    : currentPenalty
      ? `imp-penalty-${currentPenalty.id}`
      : isSpinning
        ? "imp-wheel-spinning"
        : phase === "idle"
          ? "imp-idle"
          : phase === "clapper"
            ? `imp-clapper-${impressionState?.sceneNumber ?? 0}`
            : `imp-perform-${impressionState?.sceneNumber ?? 0}-${currentCard?.id ?? "none"}`;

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
          speakerLabel={performer?.name ?? "That impression"}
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
          id="impression-penalty-card"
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
              Stage Cut Forfeit / {currentPenalty.type === "physical" ? "Physical" : "Spoken"}
            </span>
            <PenaltyBadges penalty={currentPenalty} remoteMode={remoteMode} />
          </div>

          <p className="player-turn-cue">
            <strong>{performer?.name ?? "Performer"}</strong> called Cut on the scene and draws a
            lighthearted forfeit:
          </p>

          <p className="question-text-static">{currentPenalty.text}</p>

          <div className="card-actions">
            <button
              type="button"
              id="btn-impression-penalty-done"
              className="btn btn-primary"
              onClick={onPenaltyDone}
            >
              <span className="btn-label">Forfeit done</span>
            </button>
            {currentPenalty.type === "physical" ? (
              <button
                type="button"
                id="btn-impression-penalty-swap"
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

    if (isSpinning || phase === "idle" || !impressionState || !performer) {
      return (
        <motion.article
          key={cardKey}
          id="impression-stage-card"
          className="card card-prompt card-impressionalist"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              The Impressionalist / {selectedImpressionPack} ({activeImpressionPoolCount} roles)
            </span>
          </div>

          <h2 className="question-text-static">
            {isSpinning
              ? "Spinning to cast the next star…"
              : "Spin the wheel to cast who steps onto the set"}
          </h2>

          <ClapperboardGraphic
            sceneNumber={(impressionState?.sceneNumber ?? 0) + 1}
            performerName={isSpinning ? "CASTING..." : "NEXT STAR"}
            packLabel={selectedImpressionPack}
            interactive={false}
          />

          <p className="status-copy">
            Once the wheel picks a star, it docks aside and the Movie Clapperboard snaps open to
            reveal a real actor portrait, movie or series, and iconic line to perform! Don't know
            the scene? You get 1 free Re-cast per turn plus a one-tap YouTube reference link.
          </p>
        </motion.article>
      );
    }

    if (phase === "clapper" || !currentCard) {
      return (
        <motion.article
          key={cardKey}
          id="impression-stage-card"
          className="card card-prompt card-impressionalist"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Scene {impressionState.sceneNumber} / {selectedImpressionPack}
            </span>
          </div>

          <div className="impression-star-banner">
            <h2 className="impression-star-heading">{performer.name} is on set!</h2>
            <p className="status-copy">
              Quiet on the set! Snap the Movie Clapperboard to reveal who you are impersonating and
              the iconic line you have to deliver.
            </p>
          </div>

          <ClapperboardGraphic
            sceneNumber={impressionState.sceneNumber}
            performerName={performer.name}
            packLabel={selectedImpressionPack}
            interactive
            onSnap={onSnapClapper}
          />

          <div className="card-actions">
            <button
              type="button"
              id="btn-impression-action"
              className="btn btn-teal btn-block"
              onClick={onSnapClapper}
            >
              <span className="btn-label">Action! Reveal role</span>
            </button>
          </div>
        </motion.article>
      );
    }

    const showPortrait = Boolean(currentCard.imagePath && failedImageCardId !== currentCard.id);
    const referenceUrl = buildYoutubeSceneSearchUrl(
      currentCard.actor,
      currentCard.work,
      currentCard.character
    );

    return (
      <motion.article
        key={cardKey}
        id="impression-stage-card"
        className="card card-prompt card-impressionalist"
        aria-live="polite"
        {...cardMotion}
      >
        <div className="prompt-header">
          <span className="prompt-meta">
            Scene {impressionState.sceneNumber} / {currentCard.pack}
          </span>
          <span className="impression-performer-pill">{performer.name} on set</span>
        </div>

        <div className="casting-card-layout">
          <div className="actor-portrait-col">
            <div className="actor-portrait-frame">
              {showPortrait ? (
                <img
                  key={currentCard.id}
                  src={currentCard.imagePath!}
                  alt={`${currentCard.actor} portrait`}
                  className="actor-portrait-img"
                  loading="eager"
                  decoding="async"
                  onError={() => setFailedImageCardId(currentCard.id)}
                />
              ) : (
                <div className="actor-monogram-fallback" role="img" aria-label={currentCard.actor}>
                  <svg
                    className="actor-monogram-star"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z" />
                  </svg>
                  <span className="actor-monogram-initials">
                    {getActorInitials(currentCard.actor)}
                  </span>
                </div>
              )}
              <span className="actor-portrait-tag">{currentCard.year}</span>
            </div>
            {showPortrait && currentCard.imageCredit ? (
              <p className="actor-credit-caption" title={currentCard.imageCredit}>
                Photo: Wikimedia Commons
              </p>
            ) : null}
          </div>

          <div className="casting-role-col">
            <div className="casting-role-meta">
              <span className="small-caps-label">Impersonate</span>
              <h2 className="casting-actor-name">{currentCard.actor}</h2>
              <p className="casting-character-line">
                as <strong>{currentCard.character}</strong> in{" "}
                <span className="casting-work-title">{currentCard.work}</span> ({currentCard.year})
              </p>
            </div>

            <blockquote className="movie-line-quote">
              <span className="small-caps-label movie-line-kicker">Iconic line</span>
              <p className="movie-line-text">&ldquo;{currentCard.line}&rdquo;</p>
            </blockquote>

            <div className="delivery-cue-box">
              <span className="small-caps-label">Director&apos;s cue</span>
              <p className="delivery-cue-text">{currentCard.deliveryCue}</p>
            </div>

            <div className="casting-utility-row">
              <a
                href={referenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="link-impression-reference"
                className="control-pill karaoke-ext-link"
              >
                <svg
                  className="karaoke-btn-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
                <span className="btn-label">Watch reference scene on YouTube</span>
              </a>

              {!currentTwist ? (
                <button
                  type="button"
                  id="btn-impression-twist"
                  className="control-pill"
                  onClick={onDrawDirectorTwist}
                >
                  <span className="btn-label">Add Director&apos;s Twist (optional)</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {currentTwist ? (
          <div id="director-twist-banner" className="director-twist-banner">
            <div className="director-twist-copy">
              <span className="karaoke-badge-twist">Director&apos;s Twist</span>
              <h3 className="director-twist-title">{currentTwist.title}</h3>
              <p className="director-twist-text">{currentTwist.text}</p>
            </div>
            <div className="director-twist-actions">
              <button
                type="button"
                id="btn-impression-twist-reroll"
                className="control-pill"
                onClick={onDrawDirectorTwist}
              >
                <span className="btn-label">New twist</span>
              </button>
              <button
                type="button"
                id="btn-impression-twist-clear"
                className="control-pill"
                onClick={onClearDirectorTwist}
              >
                <span className="btn-label">Play straight</span>
              </button>
            </div>
          </div>
        ) : null}

        {funModes.timer ? (
          <TimerRing
            key={`imp-timer-${impressionState.sceneNumber}-${currentCard.id}`}
            resetKey={`imp-timer-${impressionState.sceneNumber}-${currentCard.id}`}
            durationSeconds={funModes.timerSeconds}
            expiredMessage="Time on set is up! Oscar-worthy or Cut?"
          />
        ) : null}

        <div className="card-actions">
          <button
            type="button"
            id="btn-impression-nailed"
            className="btn btn-primary"
            onClick={onOscarWorthy}
          >
            <span className="btn-label">Oscar-worthy!</span>
          </button>

          {impressionState.recastsLeft > 0 ? (
            <button
              type="button"
              id="btn-impression-recast"
              className="btn btn-gold"
              onClick={onRecast}
            >
              <span className="btn-label">Re-cast role (1 left)</span>
            </button>
          ) : null}

          <button
            type="button"
            id="btn-impression-forfeit"
            className="btn btn-secondary"
            onClick={onCutForfeit}
          >
            <span className="btn-label">
              {penaltiesEnabled ? "Cut! (Forfeit)" : "Pass scene"}
            </span>
          </button>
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

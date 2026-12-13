import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { VoteCounts } from "../engine/gameEngine";
import { aggregateLiveVotes } from "../multiplayer/permissions";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";

interface VoteCardProps {
  speakerLabel: string;
  onlineMode?: boolean;
  liveVotes?: LiveVoteState | null;
  myClientId?: string;
  onlineCount?: number;
  canReveal?: boolean;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
}

export function VoteCard({
  speakerLabel,
  onlineMode = false,
  liveVotes = null,
  myClientId = "",
  onlineCount = 0,
  canReveal = true,
  onCastOnlineVote,
  onRevealOnlineVote,
  onCompleteVote,
  onSkipVote
}: VoteCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [localVotes, setLocalVotes] = useState<VoteCounts>({
    loved: 0,
    interesting: 0,
    wantMore: 0
  });
  const [localRevealed, setLocalRevealed] = useState(false);

  const isOnline = Boolean(onlineMode && liveVotes);
  const votes = isOnline && liveVotes ? aggregateLiveVotes(liveVotes) : localVotes;
  const revealed = isOnline && liveVotes ? liveVotes.revealed : localRevealed;
  const myChoice = isOnline && liveVotes && myClientId ? liveVotes.votesByClient[myClientId] ?? null : null;

  const totalVotes = votes.loved + votes.interesting + votes.wantMore;

  const bump = (field: keyof VoteCounts) => {
    if (isOnline) {
      onCastOnlineVote?.(field);
      return;
    }
    setLocalVotes(prev => ({ ...prev, [field]: prev[field] + 1 }));
  };

  return (
    <motion.article
      id="vote-card"
      className="card card-prompt card-vote"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
    >
      <p className="prompt-meta">
        {isOnline ? "Live Group Vote" : "Group vote"} / {speakerLabel}
      </p>
      <h2 className="question-text-static">How did that land?</h2>
      <p className="turn-line">
        {isOnline
          ? `Tap your vote on your device (${totalVotes} of ${Math.max(1, onlineCount)} online voted).`
          : "Anyone at the table can tap a reaction before moving to the next spin."}
      </p>

      <div className="vote-grid">
        <button
          type="button"
          id="btn-vote-loved"
          className={myChoice === "loved" ? "btn btn-berry vote-btn is-my-vote" : "btn btn-berry vote-btn"}
          aria-pressed={isOnline ? myChoice === "loved" : undefined}
          disabled={revealed}
          onClick={() => bump("loved")}
        >
          <span className="btn-label">
            Loved it <span className="vote-count">({votes.loved})</span>
          </span>
        </button>

        <button
          type="button"
          id="btn-vote-interesting"
          className={
            myChoice === "interesting" ? "btn btn-cobalt vote-btn is-my-vote" : "btn btn-cobalt vote-btn"
          }
          aria-pressed={isOnline ? myChoice === "interesting" : undefined}
          disabled={revealed}
          onClick={() => bump("interesting")}
        >
          <span className="btn-label">
            Interesting <span className="vote-count">({votes.interesting})</span>
          </span>
        </button>

        <button
          type="button"
          id="btn-vote-more"
          className={
            myChoice === "wantMore" ? "btn btn-gold vote-btn is-my-vote" : "btn btn-gold vote-btn"
          }
          aria-pressed={isOnline ? myChoice === "wantMore" : undefined}
          disabled={revealed}
          onClick={() => bump("wantMore")}
        >
          <span className="btn-label">
            Want more <span className="vote-count">({votes.wantMore})</span>
          </span>
        </button>
      </div>

      {revealed ? (
        <motion.p
          id="vote-reveal-line"
          className="status-banner"
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : { duration: 0.5, ease: EASE_EDITORIAL }
          }
        >
          Table tally ({totalVotes} total): {votes.loved} Loved it, {votes.interesting} Interesting,{" "}
          {votes.wantMore} Want more.
        </motion.p>
      ) : null}

      <div className="card-actions">
        {!revealed ? (
          <>
            <button
              type="button"
              id="btn-reveal-vote"
              className="btn btn-primary"
              disabled={isOnline && !canReveal}
              onClick={() => {
                if (isOnline) {
                  onRevealOnlineVote?.();
                } else {
                  setLocalRevealed(true);
                }
              }}
            >
              <span className="btn-label">
                {isOnline && !canReveal ? "Waiting for Host to reveal..." : "Reveal tally"}
              </span>
            </button>
            {!isOnline || canReveal ? (
              <button
                type="button"
                id="btn-skip-vote"
                className="btn btn-ghost"
                onClick={onSkipVote}
              >
                <span className="btn-label">Skip vote</span>
              </button>
            ) : null}
          </>
        ) : (
          <button
            type="button"
            id="btn-continue-after-vote"
            className="btn btn-primary"
            disabled={isOnline && !canReveal}
            onClick={() => onCompleteVote(votes)}
          >
            <span className="btn-label">
              {isOnline && !canReveal ? "Waiting for next spin..." : "Continue"}
            </span>
          </button>
        )}
      </div>
    </motion.article>
  );
}

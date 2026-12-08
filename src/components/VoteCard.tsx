import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { VoteCounts } from "../engine/gameEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";

interface VoteCardProps {
  speakerLabel: string;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
}

export function VoteCard({ speakerLabel, onCompleteVote, onSkipVote }: VoteCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [votes, setVotes] = useState<VoteCounts>({
    loved: 0,
    interesting: 0,
    wantMore: 0
  });
  const [revealed, setRevealed] = useState(false);

  const totalVotes = votes.loved + votes.interesting + votes.wantMore;

  const bump = (field: keyof VoteCounts) => {
    setVotes(prev => ({ ...prev, [field]: prev[field] + 1 }));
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
      <p className="prompt-meta">Group vote / {speakerLabel}</p>
      <h2 className="question-text-static">How did that land?</h2>
      <p className="turn-line">
        Anyone at the table can tap a reaction before moving to the next spin.
      </p>

      <div className="vote-grid">
        <button
          type="button"
          id="btn-vote-loved"
          className="btn btn-berry vote-btn"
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
          className="btn btn-cobalt vote-btn"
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
          className="btn btn-gold vote-btn"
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
              onClick={() => setRevealed(true)}
            >
              <span className="btn-label">Reveal tally</span>
            </button>
            <button
              type="button"
              id="btn-skip-vote"
              className="btn btn-ghost"
              onClick={onSkipVote}
            >
              <span className="btn-label">Skip vote</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            id="btn-continue-after-vote"
            className="btn btn-primary"
            onClick={() => onCompleteVote(votes)}
          >
            <span className="btn-label">Continue</span>
          </button>
        )}
      </div>
    </motion.article>
  );
}

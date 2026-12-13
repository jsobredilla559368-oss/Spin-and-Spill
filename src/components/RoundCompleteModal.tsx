import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { GameMode, Player, TurnCompletionResult } from "../engine/gameEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION } from "../motion/presets";
import { BadgeList } from "./BadgeList";

interface RoundCompleteModalProps {
  summary: TurnCompletionResult | null;
  gameMode: GameMode;
  players?: readonly Player[];
  isInRoom?: boolean;
  isRoomHost?: boolean;
  onStartNextRound: () => void;
  onEditPlayers: () => void;
  onClose: () => void;
}

export function RoundCompleteModal({
  summary,
  gameMode,
  players = [],
  isInRoom = false,
  isRoomHost = true,
  onStartNextRound,
  onEditPlayers,
  onClose
}: RoundCompleteModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(summary);

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    nextBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {summary ? (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.08 } }}
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : { duration: 0.5, ease: EASE_EDITORIAL }
          }
          onClick={event => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            id="modal-round-complete"
            className="round-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="round-dialog-title"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.7, ease: EASE_EDITORIAL }
            }
          >
            <p className="prompt-meta">Round complete</p>
            <h2 id="round-dialog-title" className="dialog-title">
              {gameMode === "kings-game"
                ? "Everyone wore the crown"
                : gameMode === "carrot-in-a-box"
                  ? "Everyone faced the boxes"
                  : gameMode === "sing-with-a-twist"
                    ? "Everyone took the mic"
                    : gameMode === "the-impressionalist"
                      ? "Everyone hit their mark"
                      : "Everyone took a turn"}
            </h2>
            <p id="round-summary-text" className="status-copy">
              {gameMode === "kings-game" ? (
                <>
                  All {summary.totalPlayers} players reigned as King in Round {summary.roundNumber}.
                  Decrees completed: {summary.turnStats.decreesCompleted}, Refused:{" "}
                  {summary.turnStats.skipped}, Forfeits taken: {summary.turnStats.penaltiesTaken}.
                </>
              ) : gameMode === "carrot-in-a-box" ? (
                <>
                  All {summary.totalPlayers} players faced the boxes in Round {summary.roundNumber}.
                  Duels played: {summary.turnStats.carrotDuels}, Box swaps:{" "}
                  {summary.turnStats.carrotSwaps}, Successful bluffs:{" "}
                  {summary.turnStats.successfulBluffs}, Forfeits taken:{" "}
                  {summary.turnStats.penaltiesTaken}.
                </>
              ) : gameMode === "sing-with-a-twist" ? (
                <>
                  All {summary.totalPlayers} players took the mic in Round {summary.roundNumber}.
                  Songs nailed: {summary.turnStats.songsCompleted}, Song re-rolls:{" "}
                  {summary.turnStats.songRerollsUsed}, Stage fright passes:{" "}
                  {summary.turnStats.skipped}, Forfeits taken: {summary.turnStats.penaltiesTaken}.
                </>
              ) : gameMode === "the-impressionalist" ? (
                <>
                  All {summary.totalPlayers} players stepped onto the set in Round{" "}
                  {summary.roundNumber}. Scenes nailed: {summary.turnStats.impressionsCompleted},
                  Re-casts: {summary.turnStats.impressionRecastsUsed}, Cuts/passes:{" "}
                  {summary.turnStats.skipped}, Forfeits taken: {summary.turnStats.penaltiesTaken}.
                </>
              ) : gameMode === "truth-or-dare" ? (
                <>
                  All {summary.totalPlayers} players answered in Round {summary.roundNumber}. Truths:{" "}
                  {summary.turnStats.truthsCompleted}, Dares: {summary.turnStats.daresCompleted},
                  Refused: {summary.turnStats.skipped}, Forfeits taken:{" "}
                  {summary.turnStats.penaltiesTaken}.
                </>
              ) : (
                <>
                  All {summary.totalPlayers} players took a turn in Round {summary.roundNumber}.
                  Answered: {summary.turnStats.answered}, Skipped: {summary.turnStats.skipped},
                  Penalties taken: {summary.turnStats.penaltiesTaken}
                  {summary.turnStats.challengesCompleted > 0
                    ? `, Challenges completed: ${summary.turnStats.challengesCompleted}`
                    : ""}
                  {summary.turnStats.wildcardsDrawn > 0
                    ? `, Wildcards: ${summary.turnStats.wildcardsDrawn}`
                    : ""}
                  {summary.turnStats.jackpotsTriggered > 0
                    ? `, Jackpots: ${summary.turnStats.jackpotsTriggered}`
                    : ""}
                  {summary.turnStats.doomsTriggered > 0
                    ? `, Cards of Doom: ${summary.turnStats.doomsTriggered}`
                    : ""}
                  .
                </>
              )}
            </p>

            <BadgeList badges={summary.badges} />

            {gameMode === "question-deck" &&
            players.some(p => p.shields > 0 || p.deflects > 0) ? (
              <div id="round-carryover-strip" className="carryover-strip" aria-label="Power cards carrying into next round">
                <span className="small-caps-label">
                  Carrying into Round {summary.roundNumber + 1}
                </span>
                <ul className="carryover-list">
                  {players
                    .filter(p => p.shields > 0 || p.deflects > 0)
                    .map(p => (
                      <li key={p.id} className="carryover-item">
                        <span className="carryover-name">{p.name}</span>
                        <span className="carryover-pills">
                          {p.shields > 0 ? (
                            <span className="rail-shield-pill">Shield x{p.shields}</span>
                          ) : null}
                          {p.deflects > 0 ? (
                            <span className="rail-deflect-pill">Deflect x{p.deflects}</span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}

            {isInRoom && !isRoomHost ? (
              <div className="dialog-actions">
                <p className="setup-guest-wait">Waiting for the Host to start the next round...</p>
                <button
                  ref={nextBtnRef}
                  type="button"
                  id="btn-round-dismiss"
                  className="btn btn-secondary"
                  onClick={onClose}
                >
                  <span className="btn-label">Close summary</span>
                </button>
              </div>
            ) : (
              <div className="dialog-actions">
                <button
                  ref={nextBtnRef}
                  type="button"
                  id="btn-next-round"
                  className="btn btn-primary"
                  onClick={onStartNextRound}
                >
                  <span className="btn-label">Start next round</span>
                </button>
                <button
                  type="button"
                  id="btn-round-edit-players"
                  className="btn btn-secondary"
                  onClick={onEditPlayers}
                >
                  <span className="btn-label">Edit players</span>
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

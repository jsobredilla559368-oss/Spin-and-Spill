import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION } from "../motion/presets";

interface TimerRingProps {
  durationSeconds: 30 | 60;
  resetKey: string;
  expiredMessage?: string;
}

export function TimerRing({
  durationSeconds,
  resetKey,
  expiredMessage = "Time is up. Answered or can't answer?"
}: TimerRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const [secondsLeft, setSecondsLeft] = useState<number>(durationSeconds);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setSecondsLeft(durationSeconds);
    setIsPaused(false);
  }, [durationSeconds, resetKey]);

  useEffect(() => {
    if (isPaused || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, secondsLeft]);

  const progress = Math.max(0, Math.min(1, secondsLeft / durationSeconds));
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const isExpired = secondsLeft === 0;
  const ringStroke =
    secondsLeft <= 5 ? "var(--accent)" : secondsLeft <= 10 ? "var(--gold)" : "var(--cobalt)";

  return (
    <div className="timer-bar" aria-label="Question countdown timer">
      <div className="timer-readout">
        {!prefersReducedMotion ? (
          <motion.svg
            className="timer-ring-svg"
            width="48"
            height="48"
            viewBox="0 0 46 46"
            fill="none"
            aria-hidden="true"
            animate={{ opacity: isExpired ? 0.55 : 1 }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
          >
            <circle
              cx="23"
              cy="23"
              r={radius}
              stroke="var(--border-subtle)"
              strokeWidth="4"
            />
            <motion.circle
              cx="23"
              cy="23"
              r={radius}
              stroke={ringStroke}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.85, ease: "linear" }}
              transform="rotate(-90 23 23)"
            />
          </motion.svg>
        ) : null}

        <div className="timer-text-col">
          <span className="timer-seconds" aria-live="off">
            {secondsLeft}s
          </span>
          {isExpired ? (
            <motion.span
              className="timer-expired-msg"
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? REDUCED_OPACITY_TRANSITION
                  : { duration: 0.6, ease: EASE_EDITORIAL }
              }
            >
              {expiredMessage}
            </motion.span>
          ) : (
            <span className="timer-sub">
              {isPaused ? "Timer paused" : `${durationSeconds}s pacing`}
            </span>
          )}
        </div>
      </div>

      {!isExpired ? (
        <button
          type="button"
          id="btn-timer-pause"
          className="control-pill"
          aria-pressed={isPaused}
          onClick={() => setIsPaused(prev => !prev)}
        >
          <span className="btn-label">{isPaused ? "Resume" : "Pause"}</span>
        </button>
      ) : null}
    </div>
  );
}

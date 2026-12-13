import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { FloatingReaction } from "../multiplayer/roomTypes";
import { REDUCED_OPACITY_TRANSITION } from "../motion/presets";

interface ReactionOverlayProps {
  reactions: readonly FloatingReaction[];
}

export function ReactionOverlay({ reactions }: ReactionOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  if (reactions.length === 0) return null;

  return (
    <div className="reaction-overlay" aria-live="off" aria-hidden="true">
      <AnimatePresence>
        {reactions.map((rx, idx) => (
          <motion.div
            key={rx.id}
            className={`floating-reaction is-${rx.code}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 26, scale: 0.78, x: (idx % 3 - 1) * 18 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: [0, 1, 1, 0], y: -74, scale: [0.85, 1.08, 1] }
            }
            exit={{ opacity: 0 }}
            transition={
              prefersReducedMotion
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 2.2, ease: "easeOut" }
            }
          >
            <span className="floating-reaction-badge">{rx.label}</span>
            <span className="floating-reaction-sender">{rx.senderName}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

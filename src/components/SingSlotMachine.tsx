import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo
} from "framer-motion";
import type { SingSongItem, SingTwistItem } from "../engine/gameEngine";
import { soundEngine } from "../audio/soundEngine";
import { SPRING_BOUNCY, SPRING_SNAPPY } from "../motion/presets";

const REEL_ITEM_HEIGHT = 124;
const MARQUEE_BULB_COUNT = 9;
const REEL_EASE: [number, number, number, number] = [0.12, 0.96, 0.24, 1];

interface SingSlotMachineProps {
  songs: readonly SingSongItem[];
  twists: readonly SingTwistItem[];
  currentSong: SingSongItem | null;
  currentTwist: SingTwistItem | null;
  phase: "idle" | "ready-to-pull" | "rolling" | "perform";
  rollNonce: number;
  rollScope: "both" | "song-only";
  compact?: boolean;
  onPullLever?: () => void;
  onRollComplete?: () => void;
}

function buildStrip<T extends { id: string }>(
  pool: readonly T[],
  target: T | null,
  seed: number,
  length: number
): T[] {
  if (!target) return [];
  if (pool.length === 0) return [target];
  const decoys = pool.filter(item => item.id !== target.id);
  const source = decoys.length > 0 ? decoys : pool;
  const items: T[] = [];
  for (let i = 0; i < length - 1; i++) {
    items.push(source[(seed * 7 + i * 3 + 1) % source.length]);
  }
  items.push(target);
  return items;
}

export function SingSlotMachine({
  songs,
  twists,
  currentSong,
  currentTwist,
  phase,
  rollNonce,
  rollScope,
  compact = false,
  onPullLever,
  onRollComplete
}: SingSlotMachineProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRolling = phase === "rolling";
  const canPull = phase === "ready-to-pull" && Boolean(onPullLever);
  const isTwistLockedForReroll = isRolling && rollScope === "song-only";

  const [songLockedFlash, setSongLockedFlash] = useState(false);
  const [twistLockedFlash, setTwistLockedFlash] = useState(false);
  const [isDraggingLever, setIsDraggingLever] = useState(false);
  const leverDraggedRef = useRef(false);

  const onRollCompleteRef = useRef(onRollComplete);
  onRollCompleteRef.current = onRollComplete;
  const completedNonceRef = useRef(0);

  const songReelY = useMotionValue(0);
  const twistReelY = useMotionValue(0);

  // Physical arcade lever pull motion value (0 -> 72px down)
  const leverDragY = useMotionValue(0);
  const leverShaftScaleY = useTransform(leverDragY, [0, 72], [1, 0.35]);
  const leverArmRotate = useTransform(leverDragY, [0, 72], [0, 26]);

  const songStrip = useMemo(
    () => buildStrip(songs, currentSong, rollNonce + 1, 24),
    [songs, currentSong, rollNonce]
  );

  const twistStrip = useMemo(
    () => buildStrip(twists, currentTwist, rollNonce + 5, 32),
    [twists, currentTwist, rollNonce]
  );

  // Drive staggered 2-reel arcade animation whenever rollNonce ticks in "rolling" phase
  useEffect(() => {
    if (!isRolling || rollNonce === 0 || !currentSong || !currentTwist) {
      return;
    }

    let cancelled = false;
    setSongLockedFlash(false);
    setTwistLockedFlash(false);

    const songTargetY = -Math.max(0, songStrip.length - 1) * REEL_ITEM_HEIGHT;
    const twistTargetY = -Math.max(0, twistStrip.length - 1) * REEL_ITEM_HEIGHT;

    if (prefersReducedMotion) {
      songReelY.set(songTargetY);
      twistReelY.set(twistTargetY);
      soundEngine.playReelLock(rollScope === "both" ? 2 : 1);
      if (rollScope === "both") {
        soundEngine.playSlotJackpot();
      }
      const timerId = window.setTimeout(() => {
        if (!cancelled && completedNonceRef.current !== rollNonce) {
          completedNonceRef.current = rollNonce;
          onRollCompleteRef.current?.();
        }
      }, 180);
      return () => {
        cancelled = true;
        window.clearTimeout(timerId);
      };
    }

    let lastSongCell = 0;
    let lastTwistCell = 0;
    let songFinished = false;

    songReelY.set(0);
    const songDuration = rollScope === "song-only" ? 2.5 : 2.8;
    const songControls = animate(songReelY, songTargetY, {
      duration: songDuration,
      ease: REEL_EASE,
      onUpdate: latest => {
        if (cancelled) return;
        const cell = Math.floor(Math.abs(latest) / REEL_ITEM_HEIGHT);
        if (cell !== lastSongCell) {
          lastSongCell = cell;
          soundEngine.playSlotTick();
        }
      },
      onComplete: () => {
        if (cancelled) return;
        songFinished = true;
        soundEngine.playReelLock(1);
        setSongLockedFlash(true);
        if (rollScope === "song-only") {
          if (completedNonceRef.current !== rollNonce) {
            completedNonceRef.current = rollNonce;
            onRollCompleteRef.current?.();
          }
        }
      }
    });

    let twistControls: ReturnType<typeof animate> | null = null;
    if (rollScope === "both") {
      twistReelY.set(0);
      twistControls = animate(twistReelY, twistTargetY, {
        duration: 4.1,
        ease: REEL_EASE,
        onUpdate: latest => {
          if (cancelled) return;
          const cell = Math.floor(Math.abs(latest) / REEL_ITEM_HEIGHT);
          if (cell !== lastTwistCell) {
            lastTwistCell = cell;
            if (songFinished) {
              soundEngine.playSlotTick();
            }
          }
        },
        onComplete: () => {
          if (cancelled) return;
          soundEngine.playReelLock(2);
          soundEngine.playSlotJackpot();
          setTwistLockedFlash(true);
          if (completedNonceRef.current !== rollNonce) {
            completedNonceRef.current = rollNonce;
            onRollCompleteRef.current?.();
          }
        }
      });
    } else {
      twistReelY.set(twistTargetY);
    }

    return () => {
      cancelled = true;
      songControls.stop();
      twistControls?.stop();
    };
  }, [
    isRolling,
    rollNonce,
    rollScope,
    currentSong,
    currentTwist,
    songStrip.length,
    twistStrip.length,
    prefersReducedMotion,
    songReelY,
    twistReelY
  ]);

  // Snap strips cleanly to final position when entering "perform" or resetting to idle
  useEffect(() => {
    if (phase === "perform") {
      songReelY.set(-Math.max(0, songStrip.length - 1) * REEL_ITEM_HEIGHT);
      twistReelY.set(-Math.max(0, twistStrip.length - 1) * REEL_ITEM_HEIGHT);
    } else if (phase === "idle" || phase === "ready-to-pull") {
      songReelY.set(0);
      twistReelY.set(0);
      setSongLockedFlash(false);
      setTwistLockedFlash(false);
    }
  }, [phase, songStrip.length, twistStrip.length, songReelY, twistReelY]);

  const triggerLeverPull = () => {
    if (!canPull || !onPullLever) return;
    if (!prefersReducedMotion) {
      animate(leverDragY, 64, {
        duration: 0.14,
        onComplete: () => {
          animate(leverDragY, 0, SPRING_BOUNCY);
        }
      });
    }
    onPullLever();
  };

  const handleLeverDragStart = () => {
    setIsDraggingLever(true);
    leverDraggedRef.current = false;
  };

  const handleLeverDrag = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.y) > 8) {
      leverDraggedRef.current = true;
    }
  };

  const handleLeverDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDraggingLever(false);
    const pulledDown = info.offset.y >= 34 || (info.velocity.y >= 220 && info.offset.y >= 12);
    if (!prefersReducedMotion) {
      animate(leverDragY, 0, SPRING_BOUNCY);
    } else {
      leverDragY.set(0);
    }
    if (pulledDown && canPull) {
      onPullLever?.();
    }
  };

  const handleLeverClick = () => {
    if (leverDraggedRef.current) {
      leverDraggedRef.current = false;
      return;
    }
    triggerLeverPull();
  };

  const handleLeverKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canPull) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerLeverPull();
    }
  };

  return (
    <div className={compact ? "slot-machine-wrap is-compact" : "slot-machine-wrap"}>
      <div className={isRolling ? "slot-cabinet is-rolling" : "slot-cabinet"}>
        {/* Top Berry Magenta Marquee with Chasing Bulbs while spinning */}
        <div className="slot-marquee" aria-hidden="true">
          <div className="slot-bulbs-row">
            {Array.from({ length: MARQUEE_BULB_COUNT }, (_, idx) => (
              <span
                key={`slot-bulb-${idx}`}
                className={
                  isRolling && !prefersReducedMotion
                    ? "slot-bulb is-chasing"
                    : idx % 2 === 0
                      ? "slot-bulb is-gold"
                      : "slot-bulb is-cream"
                }
                style={
                  isRolling && !prefersReducedMotion
                    ? { animationDelay: `${(idx % 3) * 0.14}s` }
                    : undefined
                }
              />
            ))}
          </div>
          <span className="slot-marquee-title">SING WITH A TWIST</span>
        </div>

        {/* Recessed Twin Drum Reel Windows */}
        <div className="slot-reels-grid">
          {/* Reel 1: Song */}
          <div className="slot-reel-col">
            <div className="slot-reel-head">
              <span className="slot-reel-label">Reel 1: Song</span>
              {songLockedFlash && phase === "perform" ? (
                <span className="slot-status-pill is-locked">Locked</span>
              ) : null}
            </div>
            <div className="slot-reel-window" aria-live="off">
              <div className="slot-reel-pointer-l" aria-hidden="true" />
              <div className="slot-reel-pointer-r" aria-hidden="true" />
              {currentSong && songStrip.length > 0 ? (
                <motion.div
                  className="slot-reel-strip"
                  style={{ y: songReelY }}
                >
                  {songStrip.map((song, idx) => (
                    <div key={`${song.id}-${idx}`} className="slot-reel-cell is-song">
                      <span className="slot-cell-tag">
                        {song.vibe} · {song.era}
                      </span>
                      <span className="slot-cell-title">{song.title}</span>
                      <span className="slot-cell-sub">{song.artist}</span>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <div className="slot-reel-cell is-placeholder">
                  <span className="slot-cell-tag">Ready</span>
                  <span className="slot-cell-title">Mystery Song</span>
                  <span className="slot-cell-sub">Pull the lever to roll</span>
                </div>
              )}
            </div>
          </div>

          {/* Reel 2: Twist */}
          <div className="slot-reel-col">
            <div className="slot-reel-head">
              <span className="slot-reel-label">Reel 2: Twist</span>
              {isTwistLockedForReroll ? (
                <span className="slot-status-pill is-gold-lock">Twist Locked</span>
              ) : twistLockedFlash && phase === "perform" ? (
                <span className="slot-status-pill is-locked">Locked</span>
              ) : null}
            </div>
            <div
              className={
                isTwistLockedForReroll ? "slot-reel-window is-locked-reel" : "slot-reel-window"
              }
              aria-live="off"
            >
              <div className="slot-reel-pointer-l" aria-hidden="true" />
              <div className="slot-reel-pointer-r" aria-hidden="true" />
              {currentTwist && twistStrip.length > 0 ? (
                <motion.div
                  className="slot-reel-strip"
                  style={{ y: twistReelY }}
                >
                  {twistStrip.map((twist, idx) => (
                    <div key={`${twist.id}-${idx}`} className="slot-reel-cell is-twist">
                      <span className="slot-cell-tag">{twist.category}</span>
                      <span className="slot-cell-title">{twist.title}</span>
                      <span className="slot-cell-sub">{twist.text}</span>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <div className="slot-reel-cell is-placeholder">
                  <span className="slot-cell-tag">Ready</span>
                  <span className="slot-cell-title">Mystery Twist</span>
                  <span className="slot-cell-sub">Vocal, Acting, or Crowd</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Physical Pull-Down Arcade Lever */}
      {!compact ? (
        <div
          className={[
            "slot-lever-assembly",
            canPull ? "is-ready" : "is-disabled",
            isDraggingLever ? "is-pulling" : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div className="slot-lever-mount" aria-hidden="true" />
          <motion.div
            className="slot-lever-shaft"
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : { scaleY: leverShaftScaleY, rotateZ: leverArmRotate }
            }
          />
          <motion.div
            id="slot-lever-handle"
            role="button"
            tabIndex={canPull ? 0 : -1}
            aria-disabled={!canPull}
            aria-label={
              canPull
                ? "Pull arcade lever down or tap to spin Song and Twist reels"
                : isRolling
                  ? "Slot reels are spinning"
                  : "Slot lever locked until next turn"
            }
            className="slot-lever-knob"
            drag={canPull && !prefersReducedMotion ? "y" : false}
            dragConstraints={{ top: 0, bottom: 72 }}
            dragElastic={0.12}
            dragMomentum={false}
            style={prefersReducedMotion ? undefined : { y: leverDragY }}
            whileHover={canPull && !prefersReducedMotion ? { scale: 1.08 } : undefined}
            transition={SPRING_SNAPPY}
            onDragStart={handleLeverDragStart}
            onDrag={handleLeverDrag}
            onDragEnd={handleLeverDragEnd}
            onClick={handleLeverClick}
            onKeyDown={handleLeverKeyDown}
          >
            <span className="slot-knob-glint" aria-hidden="true" />
          </motion.div>
          <span className="slot-lever-caption" aria-hidden="true">
            {canPull ? (isDraggingLever ? "Release!" : "Pull down") : isRolling ? "Rolling…" : "Locked"}
          </span>
        </div>
      ) : null}
    </div>
  );
}

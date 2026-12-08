import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo
} from "framer-motion";
import { REDUCED_OPACITY_TRANSITION, SPRING_BOUNCY, SPRING_SNAPPY } from "../motion/presets";

export interface CarrotBox3DProps {
  id?: string;
  boxLabel: "Box A" | "Box B";
  tone: "cobalt" | "emerald";
  size?: "compact" | "hero";
  isOpen: boolean;
  interactive: boolean;
  contents: "hidden" | "carrot" | "empty";
  dragHint?: string;
  ariaLabel?: string;
  onOpen?: () => void;
}

function RibbonBowSvg() {
  return (
    <svg
      className="box3d-bow-svg"
      width="56"
      height="34"
      viewBox="0 0 56 34"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M28 20 C18 4 4 8 8 20 C11 27 21 24 28 20 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M28 20 C38 4 52 8 48 20 C45 27 35 24 28 20 Z"
        fill="var(--gold)"
        stroke="#18181B"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="20" r="6" fill="var(--accent)" stroke="#18181B" strokeWidth="2.4" />
    </svg>
  );
}

function PopCarrotArt() {
  return (
    <svg
      className="box3d-carrot-svg"
      width="112"
      height="128"
      viewBox="0 0 112 128"
      fill="none"
      aria-hidden="true"
    >
      {/* Sparkle rays */}
      <path d="M22 28 L12 18" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M90 28 L100 18" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M56 14 L56 4" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 54 L6 52" stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M96 54 L106 52" stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />

      {/* Leafy Mint Emerald crown */}
      <path
        d="M56 44 C46 26 32 20 27 29 C23 36 36 43 50 46 Z"
        fill="#10B981"
        stroke="#18181B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M56 44 C56 22 49 14 56 14 C63 14 56 22 56 44 Z"
        fill="#047857"
        stroke="#18181B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M56 44 C66 26 80 20 85 29 C89 36 76 43 62 46 Z"
        fill="#10B981"
        stroke="#18181B"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Sculpted Carrot body */}
      <path
        d="M36 48 C36 40 76 40 76 48 L62 114 C60 122 52 122 50 114 Z"
        fill="#F97316"
        stroke="#18181B"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {/* Highlight sheen */}
      <path
        d="M44 52 C44 52 46 76 51 102"
        stroke="#FDBA74"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Carrot contour ridges */}
      <path d="M44 60 L54 60" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M56 74 L67 74" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M48 88 L59 88" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M53 102 L61 102" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function EmptyDustArt() {
  return (
    <svg
      className="box3d-empty-svg"
      width="96"
      height="78"
      viewBox="0 0 96 78"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 52 C30 38 44 36 49 44 C53 50 47 57 41 55"
        stroke="var(--text-muted)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M55 34 C62 24 74 26 75 34 C76 40 69 44 65 41"
        stroke="var(--text-muted)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="28" r="3" fill="var(--text-muted)" opacity="0.7" />
      <circle cx="66" cy="54" r="2.5" fill="var(--text-muted)" opacity="0.65" />
    </svg>
  );
}

export function CarrotBox3D({
  id,
  boxLabel,
  tone,
  size = "hero",
  isOpen,
  interactive,
  contents,
  dragHint,
  ariaLabel,
  onOpen
}: CarrotBox3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const didDragMoveRef = useRef(false);

  // Real-time vertical lid lift driven by drag gesture (0 -> -110px)
  const dragY = useMotionValue(0);
  const lidLiftY = useTransform(dragY, [-120, 0], [-98, 0]);
  const lidTiltZ = useTransform(dragY, [-120, 0], [16, 0]);
  const lidTiltX = useTransform(dragY, [-120, 0], [14, 0]);

  useEffect(() => {
    if (isOpen) {
      if (prefersReducedMotion) {
        dragY.set(-110);
      } else {
        animate(dragY, -118, SPRING_SNAPPY);
      }
    } else {
      if (prefersReducedMotion) {
        dragY.set(0);
      } else {
        animate(dragY, 0, SPRING_SNAPPY);
      }
    }
  }, [isOpen, prefersReducedMotion, dragY]);

  const badgeLetter = boxLabel === "Box A" ? "A" : "B";
  const canGrab = interactive && !isOpen;
  const showContents = isOpen && contents !== "hidden";

  const triggerOpen = () => {
    if (!canGrab || !onOpen) return;
    onOpen();
  };

  const handleDragStart = () => {
    setIsDragging(true);
    didDragMoveRef.current = false;
  };

  const handleDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.y) > 8 || Math.abs(info.offset.x) > 8) {
      didDragMoveRef.current = true;
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    const pulledHighEnough = info.offset.y <= -40;
    const flickedUp = info.velocity.y <= -260 && info.offset.y <= -14;
    if (pulledHighEnough || flickedUp) {
      triggerOpen();
      return;
    }
    if (!prefersReducedMotion) {
      animate(dragY, 0, SPRING_SNAPPY);
    } else {
      dragY.set(0);
    }
  };

  const handleClick = () => {
    if (didDragMoveRef.current) {
      didDragMoveRef.current = false;
      return;
    }
    triggerOpen();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canGrab) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerOpen();
    }
  };

  const sceneClass = [
    "box3d-scene",
    size === "compact" ? "is-compact" : "is-hero",
    tone === "cobalt" ? "is-cobalt" : "is-emerald",
    isOpen ? "is-open" : "is-sealed",
    canGrab ? "is-interactive" : "",
    isDragging ? "is-dragging" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={sceneClass}>
      {/* Grounded contact shadow */}
      <div className="box3d-floor-shadow" aria-hidden="true" />

      {/* True CSS 3D isometric box rig */}
      <div className="box3d-rig" aria-hidden="true">
        {/* 5-faced hollow 3D box base */}
        <div className="box3d-base">
          <div className="box3d-face box3d-back" />
          <div className="box3d-face box3d-left" />
          <div className="box3d-face box3d-bottom" />

          {/* Contents rise from inside the hollow 3D cavity */}
          <AnimatePresence>
            {showContents ? (
              <motion.div
                key={`payload-${contents}`}
                className="box3d-contents"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 38, scale: 0.68 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: contents === "carrot" ? -26 : -10,
                        scale: 1
                      }
                }
                exit={{ opacity: 0 }}
                transition={
                  prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_BOUNCY
                }
              >
                <div className="box3d-contents-billboard">
                  {contents === "carrot" ? <PopCarrotArt /> : <EmptyDustArt />}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Front & Right exterior walls sit in front of the cavity in 3D Z-order */}
          <div className="box3d-face box3d-front">
            <span className="box3d-ribbon-v" />
            <span className="box3d-crest">{badgeLetter}</span>
          </div>
          <div className="box3d-face box3d-right">
            <span className="box3d-ribbon-v" />
          </div>
        </div>

        {/* Separate overhanging 5-faced 3D removable lid */}
        <motion.div
          className="box3d-lid-anchor"
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: lidLiftY,
                  rotateZ: lidTiltZ,
                  rotateX: lidTiltX
                }
          }
        >
          <div className="box3d-lid-cube">
            <div className="box3d-lid-face box3d-lid-top">
              <span className="box3d-lid-ribbon-x" />
              <span className="box3d-lid-ribbon-y" />
              <RibbonBowSvg />
            </div>
            <div className="box3d-lid-face box3d-lid-front">
              <span className="box3d-ribbon-v" />
            </div>
            <div className="box3d-lid-face box3d-lid-right">
              <span className="box3d-ribbon-v" />
            </div>
            <div className="box3d-lid-face box3d-lid-back" />
            <div className="box3d-lid-face box3d-lid-left" />
          </div>
        </motion.div>
      </div>

      {/* Screen-space drag & keyboard handle over the lid so touch dragging never skews */}
      {canGrab ? (
        <motion.div
          id={id}
          role="button"
          tabIndex={0}
          aria-label={ariaLabel ?? `Lift lid off ${boxLabel}`}
          className="box3d-drag-hitarea"
          drag={prefersReducedMotion ? false : "y"}
          dragConstraints={{ top: -115, bottom: 0 }}
          dragElastic={0.14}
          dragMomentum={false}
          style={prefersReducedMotion ? undefined : { y: dragY }}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          {dragHint ? (
            <span className="box3d-drag-pill">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7 12 V2 M3 6 L7 2 L11 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{isDragging ? "Pull higher to pop!" : dragHint}</span>
            </span>
          ) : null}
        </motion.div>
      ) : null}
    </div>
  );
}

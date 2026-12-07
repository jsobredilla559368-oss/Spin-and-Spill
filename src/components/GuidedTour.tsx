import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION } from "../motion/presets";

export interface TourStep {
  id: string;
  selector: string;
  label: string;
  title: string;
  body: string;
}

interface GuidedTourProps {
  isOpen: boolean;
  steps: readonly TourStep[];
  finalLabel?: string;
  onComplete: () => void;
  onSkip: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface BubbleLayout {
  top: number;
  left: number;
  width: number;
  tailDirection: "top" | "bottom" | "none";
  tailOffsetPx: number;
}

const SPOTLIGHT_PAD = 8;
const VIEWPORT_MARGIN = 12;

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

export function GuidedTour({
  isOpen,
  steps,
  finalLabel = "Done",
  onComplete,
  onSkip
}: GuidedTourProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [bubbleHeight, setBubbleHeight] = useState(220);

  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const activeStep = steps[stepIndex] ?? null;

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen, steps]);

  const measureTarget = useCallback(() => {
    if (!isOpen || !activeStep) {
      setTargetRect(null);
      return;
    }

    const el = document.querySelector(activeStep.selector);
    if (!(el instanceof HTMLElement)) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setTargetRect(null);
      return;
    }

    const vpWidth = window.innerWidth;
    const vpHeight = window.innerHeight;

    const rawTop = rect.top - SPOTLIGHT_PAD;
    const rawLeft = rect.left - SPOTLIGHT_PAD;
    const rawRight = rect.right + SPOTLIGHT_PAD;
    const rawBottom = rect.bottom + SPOTLIGHT_PAD;

    const top = clamp(rawTop, 4, vpHeight - 4);
    const left = clamp(rawLeft, 4, vpWidth - 4);
    const right = clamp(rawRight, top ? left + 8 : 12, vpWidth - 4);
    const bottom = clamp(rawBottom, top + 8, vpHeight - 4);

    setTargetRect({
      top,
      left,
      width: Math.max(24, right - left),
      height: Math.max(24, bottom - top)
    });
  }, [isOpen, activeStep]);

  useEffect(() => {
    if (!isOpen || !activeStep) return;

    const el = document.querySelector(activeStep.selector);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "center",
        inline: "nearest"
      });
    }

    const rafId = window.requestAnimationFrame(measureTarget);
    const t350 = window.setTimeout(measureTarget, 350);
    const t650 = window.setTimeout(measureTarget, 650);

    let observer: ResizeObserver | null = null;
    if (el instanceof HTMLElement && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureTarget);
      observer.observe(el);
    }

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t350);
      window.clearTimeout(t650);
      observer?.disconnect();
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [isOpen, activeStep, prefersReduced, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen || !bubbleRef.current) return;
    const measured = bubbleRef.current.getBoundingClientRect().height;
    if (measured > 0) {
      setBubbleHeight(measured);
    }
  }, [isOpen, stepIndex, activeStep]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      nextButtonRef.current?.focus();
    }, 60);

    return () => {
      window.clearTimeout(focusTimer);
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  const handleNext = useCallback(() => {
    if (stepIndex + 1 >= steps.length) {
      onCompleteRef.current();
    } else {
      setStepIndex(prev => prev + 1);
    }
  }, [stepIndex, steps.length]);

  const handleBack = useCallback(() => {
    setStepIndex(prev => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onSkipRef.current();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleBack();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleNext, handleBack]);

  const computeBubbleLayout = (): BubbleLayout => {
    const vpWidth = typeof window !== "undefined" ? window.innerWidth : 390;
    const vpHeight = typeof window !== "undefined" ? window.innerHeight : 760;
    const width = Math.min(360, vpWidth - VIEWPORT_MARGIN * 2);

    if (!targetRect) {
      return {
        top: clamp(Math.round((vpHeight - bubbleHeight) / 2), VIEWPORT_MARGIN, vpHeight - bubbleHeight - VIEWPORT_MARGIN),
        left: Math.round((vpWidth - width) / 2),
        width,
        tailDirection: "none",
        tailOffsetPx: Math.round(width / 2)
      };
    }

    const gap = 14;
    const spaceBelow = vpHeight - (targetRect.top + targetRect.height) - VIEWPORT_MARGIN;
    const spaceAbove = targetRect.top - VIEWPORT_MARGIN;

    const placeBelow = spaceBelow >= bubbleHeight + gap || spaceBelow >= spaceAbove;
    const rawTop = placeBelow
      ? targetRect.top + targetRect.height + gap
      : targetRect.top - bubbleHeight - gap;

    const top = clamp(
      rawTop,
      VIEWPORT_MARGIN,
      Math.max(VIEWPORT_MARGIN, vpHeight - bubbleHeight - VIEWPORT_MARGIN)
    );

    const targetCenterX = targetRect.left + targetRect.width / 2;
    const left = clamp(
      targetCenterX - width / 2,
      VIEWPORT_MARGIN,
      vpWidth - width - VIEWPORT_MARGIN
    );

    const tailOffsetPx = clamp(targetCenterX - left, 24, width - 24);

    return {
      top,
      left,
      width,
      tailDirection: placeBelow ? "top" : "bottom",
      tailOffsetPx
    };
  };

  const layout = computeBubbleLayout();
  const isFirst = stepIndex === 0;
  const isLast = stepIndex + 1 >= steps.length;

  return (
    <AnimatePresence>
      {isOpen && activeStep ? (
        <>
          <motion.div
            key="tour-backdrop"
            className="tour-backdrop-clickcatch"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              prefersReduced
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.35, ease: EASE_EDITORIAL }
            }
          />

          {targetRect ? (
            <motion.div
              key="tour-spotlight"
              className="tour-spotlight"
              aria-hidden="true"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              animate={{
                opacity: 1,
                scale: 1,
                top: targetRect.top,
                left: targetRect.left,
                width: targetRect.width,
                height: targetRect.height
              }}
              exit={{ opacity: 0 }}
              transition={
                prefersReduced
                  ? REDUCED_OPACITY_TRANSITION
                  : { duration: 0.45, ease: EASE_EDITORIAL }
              }
            />
          ) : null}

          <motion.div
            key="tour-bubble"
            ref={bubbleRef}
            className="tour-bubble"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tour-step-title"
            style={{
              top: `${layout.top}px`,
              left: `${layout.left}px`,
              width: `${layout.width}px`
            }}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={
              prefersReduced
                ? REDUCED_OPACITY_TRANSITION
                : { duration: 0.45, ease: EASE_EDITORIAL }
            }
          >
            {layout.tailDirection !== "none" ? (
              <span
                className={`tour-tail ${
                  layout.tailDirection === "top" ? "is-top" : "is-bottom"
                }`}
                style={{ left: `${layout.tailOffsetPx}px` }}
                aria-hidden="true"
              />
            ) : null}

            <div className="tour-head">
              <span className="tour-step-counter">
                Step {stepIndex + 1} of {steps.length} · {activeStep.label}
              </span>
              <button
                type="button"
                id="btn-tour-skip"
                className="tour-skip-btn"
                onClick={onSkip}
              >
                <span className="btn-label">Skip guide</span>
              </button>
            </div>

            <h3 id="tour-step-title" className="tour-title">
              {activeStep.title}
            </h3>

            <p className="tour-body">{activeStep.body}</p>

            <div className="tour-actions">
              <button
                type="button"
                id="btn-tour-back"
                className="btn btn-quiet tour-nav-btn"
                disabled={isFirst}
                onClick={handleBack}
              >
                <span className="btn-label">Back</span>
              </button>

              <button
                ref={nextButtonRef}
                type="button"
                id="btn-tour-next"
                className="btn btn-primary tour-nav-btn"
                onClick={handleNext}
              >
                <span className="btn-label">
                  {isLast ? finalLabel : "Next tip"}
                </span>
              </button>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

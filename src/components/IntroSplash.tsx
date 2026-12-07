import { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion
} from "framer-motion";
import {
  LEVELS,
  assignSliceColors,
  type Player,
  type QuestionItem,
  type SliceColorKey
} from "../engine/gameEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION, splitIntoLines } from "../motion/presets";

interface IntroSplashProps {
  isLoading: boolean;
  questions: readonly QuestionItem[];
  penaltiesCount: number;
  challengesCount: number;
  savedPlayers: readonly Player[];
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onEnterTable: () => void;
}

const DEFAULT_WHEEL_LABELS = [
  "Ice Breaker",
  "Daily Habits",
  "Getting Closer",
  "Shared Memories",
  "Deep Dive",
  "Dreams & Future",
  "Fun & Silly",
  "Plot Twists"
] as const;

const SLICE_STYLE_MAP: Record<SliceColorKey, { fill: string; text: string }> = {
  ivory: {
    fill: "var(--slice-ivory-bg)",
    text: "var(--slice-ivory-fg)"
  },
  stone: {
    fill: "var(--slice-stone-bg)",
    text: "var(--slice-stone-fg)"
  },
  charcoal: {
    fill: "var(--slice-charcoal-bg)",
    text: "var(--slice-charcoal-fg)"
  },
  "brass-tint": {
    fill: "var(--slice-brass-bg)",
    text: "var(--slice-brass-fg)"
  }
};

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad)
  };
}

function describeWedge(cx: number, cy: number, radius: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    end.x.toFixed(2),
    end.y.toFixed(2),
    "A",
    radius,
    radius,
    0,
    largeArc,
    1,
    start.x.toFixed(2),
    start.y.toFixed(2),
    "Z"
  ].join(" ");
}

function truncateLabel(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(3, maxLen - 1))}…`;
}

export function IntroSplash({
  isLoading,
  questions,
  penaltiesCount,
  challengesCount,
  savedPlayers,
  theme,
  onToggleTheme,
  onEnterTable
}: IntroSplashProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);

  const rotation = useMotionValue(0);
  const shouldAnimate = !isPaused && !prefersReducedMotion;

  useAnimationFrame((_, delta) => {
    if (!shouldAnimate) return;
    const clampedDelta = Math.min(delta, 50);
    rotation.set(rotation.get() + (clampedDelta / 1000) * 12);
  });

  const previewQuestions = useMemo(() => {
    if (questions.length === 0) return [];
    const perLevel: QuestionItem[][] = LEVELS.map(lvl => questions.filter(q => q.level === lvl));
    const sampled: QuestionItem[] = [];
    for (let round = 0; round < 3; round++) {
      for (const bucket of perLevel) {
        const pick = bucket[round * 11];
        if (pick) sampled.push(pick);
      }
    }
    return sampled.length > 0 ? sampled : questions.slice(0, 8);
  }, [questions]);

  useEffect(() => {
    if (isLoading || !shouldAnimate || previewQuestions.length <= 1) return;
    const timer = window.setInterval(() => {
      setCardIndex(prev => (prev + 1) % previewQuestions.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isLoading, shouldAnimate, previewQuestions.length]);

  const wheelLabels = useMemo(() => {
    if (savedPlayers.length >= 2) {
      return savedPlayers.map(p => p.name);
    }
    return [...DEFAULT_WHEEL_LABELS];
  }, [savedPlayers]);

  const slices = useMemo(() => {
    const cx = 200;
    const cy = 200;
    const r = 170;
    const colors = assignSliceColors(wheelLabels.length);
    const sliceAngle = 360 / wheelLabels.length;
    const maxChars = wheelLabels.length >= 9 ? 9 : 14;
    const fontSize = wheelLabels.length >= 9 ? 13 : 15.5;
    const labelRadius = wheelLabels.length >= 8 ? 116 : 106;

    return wheelLabels.map((label, idx) => {
      const startAngle = idx * sliceAngle;
      const endAngle = (idx + 1) * sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      const pegPos = polarToCartesian(cx, cy, r, startAngle);
      const labelPos = polarToCartesian(cx, cy, labelRadius, midAngle);
      const textRot = midAngle > 180 ? midAngle + 90 : midAngle - 90;

      return {
        key: `${idx}-${label}`,
        label: truncateLabel(label, maxChars),
        style: SLICE_STYLE_MAP[colors[idx]],
        path: describeWedge(cx, cy, r, startAngle, endAngle),
        pegPos,
        labelPos,
        textRot,
        fontSize
      };
    });
  }, [wheelLabels]);

  const activePreview = previewQuestions[cardIndex] ?? null;
  const previewLines = useMemo(
    () => (activePreview ? splitIntoLines(activePreview.text, 34) : []),
    [activePreview]
  );

  const staggerItem = (delaySec: number) =>
    prefersReducedMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: REDUCED_OPACITY_TRANSITION
        }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay: delaySec, ease: EASE_EDITORIAL }
        };

  return (
    <div id="intro-splash" className="intro-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <svg
              className="brand-mark"
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="14"
                cy="14"
                r="12.5"
                fill="var(--bg-card)"
                stroke="var(--border-stone)"
                strokeWidth="1.5"
              />
              <path d="M14 14 L14 2 A12 12 0 0 1 25.4 10.3 Z" fill="var(--accent)" />
              <path d="M14 14 L25.4 10.3 A12 12 0 0 1 19 24.9 Z" fill="var(--slice-stone-bg)" />
              <circle cx="14" cy="14" r="2.5" fill="var(--text-primary)" />
            </svg>
            <span className="brand-wordmark" translate="no">
              Spin &amp; Know
            </span>
          </div>

          <nav className="header-controls" aria-label="Intro screen controls">
            <button
              type="button"
              id="btn-intro-pause"
              className="control-pill"
              aria-pressed={isPaused}
              disabled={Boolean(prefersReducedMotion)}
              onClick={() => setIsPaused(prev => !prev)}
            >
              <span className="btn-label">
                {prefersReducedMotion
                  ? "Reduced motion"
                  : isPaused
                    ? "Resume motion"
                    : "Pause motion"}
              </span>
            </button>

            <button
              type="button"
              id="btn-intro-theme"
              className="control-pill"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              onClick={onToggleTheme}
            >
              <span className="btn-label">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="intro-main">
        <div className="intro-stage">
          <motion.div className="intro-wheel-column" {...staggerItem(0.15)}>
            <div className="intro-wheel-box">
              <div className="intro-pointer" aria-hidden="true">
                <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
                  <path
                    d="M16 37 L4 7 C3.4 5.2 4.7 3 6.8 3 L25.2 3 C27.3 3 28.6 5.2 28 7 Z"
                    fill="var(--accent)"
                    stroke="var(--text-primary)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="16" cy="9" r="2.2" fill="var(--text-primary)" />
                </svg>
              </div>

              <svg className="wheel-brass-ring" viewBox="0 0 400 400" fill="none" aria-hidden="true">
                <motion.circle
                  cx="200"
                  cy="200"
                  r="184"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  transform="rotate(-90 200 200)"
                  initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={
                    prefersReducedMotion
                      ? REDUCED_OPACITY_TRANSITION
                      : { duration: 1.1, delay: 0.25, ease: EASE_EDITORIAL }
                  }
                />
              </svg>

              <motion.div className="intro-wheel-rotor" style={{ rotate: rotation }}>
                <svg
                  className="wheel-svg"
                  viewBox="0 0 400 400"
                  role="img"
                  aria-label={`Animated preview wheel showing ${wheelLabels.join(", ")}`}
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="174"
                    fill="none"
                    stroke="var(--border-stone)"
                    strokeWidth="1"
                  />
                  {slices.map(s => (
                    <g key={s.key}>
                      <path
                        d={s.path}
                        fill={s.style.fill}
                        stroke="var(--border-stone)"
                        strokeWidth="1"
                        strokeLinejoin="round"
                      />
                      <text
                        x={s.labelPos.x.toFixed(2)}
                        y={s.labelPos.y.toFixed(2)}
                        fill={s.style.text}
                        fontFamily="var(--font-display)"
                        fontWeight="600"
                        fontSize={s.fontSize}
                        textAnchor="middle"
                        dominantBaseline="central"
                        transform={`rotate(${s.textRot.toFixed(2)} ${s.labelPos.x.toFixed(2)} ${s.labelPos.y.toFixed(2)})`}
                      >
                        {s.label}
                      </text>
                    </g>
                  ))}

                  {slices.map(s => (
                    <circle
                      key={`peg-${s.key}`}
                      cx={s.pegPos.x.toFixed(2)}
                      cy={s.pegPos.y.toFixed(2)}
                      r="3.2"
                      fill="var(--bg-card)"
                      stroke="var(--accent)"
                      strokeWidth="1.2"
                    />
                  ))}
                </svg>
              </motion.div>

              <button
                type="button"
                id="btn-intro-wheel-tap"
                className="intro-center-tap"
                disabled={isLoading}
                aria-label={isLoading ? "Loading question deck" : "Tap wheel center to open the table"}
                onClick={onEnterTable}
              >
                <span className="btn-label">{isLoading ? "…" : "Tap"}</span>
              </button>
            </div>
          </motion.div>

          <div className="intro-copy-column">
            <motion.div {...staggerItem(0)}>
              <h1 className="editorial-heading">
                <em>Spin</em> &amp; Know
              </h1>
              <motion.div
                className="brass-rule"
                initial={prefersReducedMotion ? { scaleX: 1, opacity: 0 } : { scaleX: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={
                  prefersReducedMotion
                    ? REDUCED_OPACITY_TRANSITION
                    : { duration: 0.9, delay: 0.25, ease: EASE_EDITORIAL }
                }
              />
            </motion.div>

            <motion.p
              id="intro-deck-status"
              className="intro-status"
              aria-live="polite"
              {...staggerItem(0.18)}
            >
              {isLoading
                ? "Shuffling the tabletop deck…"
                : `${questions.length} clean questions, ${challengesCount} bonus challenges, and ${penaltiesCount} harmless penalties ready.`}
            </motion.p>

            <motion.div className="deck-slot" {...staggerItem(0.32)}>
              <AnimatePresence mode="wait" initial={false}>
                {isLoading || !activePreview ? (
                  <motion.article
                    key="intro-loading"
                    id="intro-preview-card"
                    className="card card-prompt"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={
                      prefersReducedMotion
                        ? REDUCED_OPACITY_TRANSITION
                        : { duration: 0.9, ease: EASE_EDITORIAL }
                    }
                  >
                    <p className="prompt-meta">Preparing cards</p>
                    <h2 className="question-text-static">Loading question deck…</h2>
                    <p className="status-copy">
                      Checking 4 intensity levels and 16 conversation categories.
                    </p>
                  </motion.article>
                ) : (
                  <motion.article
                    key={`intro-q-${activePreview.id}`}
                    id="intro-preview-card"
                    className="card card-prompt"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={
                      prefersReducedMotion
                        ? REDUCED_OPACITY_TRANSITION
                        : { duration: 0.9, ease: EASE_EDITORIAL }
                    }
                  >
                    <p className="prompt-meta">
                      Deck preview / {activePreview.level} / {activePreview.category}
                    </p>
                    <h2 className="question-lines">
                      {previewLines.map((line, i) => (
                        <motion.span
                          key={`${activePreview.id}-line-${i}`}
                          className="question-line"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={
                            prefersReducedMotion
                              ? REDUCED_OPACITY_TRANSITION
                              : {
                                  duration: 0.7,
                                  delay: 0.2 + i * 0.3,
                                  ease: EASE_EDITORIAL
                                }
                          }
                        >
                          {line}
                        </motion.span>
                      ))}
                    </h2>
                    <p className="status-copy">
                      {savedPlayers.length >= 2
                        ? `${savedPlayers.length} saved players on your wheel.`
                        : "Add 2 to 12 friends once you open the table."}
                    </p>
                  </motion.article>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div className="intro-cta-row" {...staggerItem(0.46)}>
              <button
                type="button"
                id="btn-enter-table"
                className="btn btn-primary btn-block"
                disabled={isLoading}
                onClick={onEnterTable}
              >
                <span className="btn-label">
                  {isLoading ? "Loading question deck…" : "Tap to open the table"}
                </span>
              </button>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}

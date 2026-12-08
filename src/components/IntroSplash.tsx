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
  type QuestionItem
} from "../engine/gameEngine";
import {
  EASE_EDITORIAL,
  REDUCED_OPACITY_TRANSITION,
  SPRING_SNAPPY,
  splitIntoLines
} from "../motion/presets";
import { SLICE_STYLE_MAP } from "./SpinWheel";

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
          initial: { opacity: 0, y: 18, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { ...SPRING_SNAPPY, delay: delaySec }
        };

  return (
    <div id="intro-splash" className="intro-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <svg
              className="brand-mark"
              width="32"
              height="32"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="12.5" fill="#FFF7E6" stroke="#18181B" strokeWidth="2" />
              <path d="M14 14 L14 2 A12 12 0 0 1 26 14 Z" fill="#D93218" />
              <path d="M14 14 L26 14 A12 12 0 0 1 14 26 Z" fill="#FFB703" />
              <path d="M14 14 L14 26 A12 12 0 0 1 2 14 Z" fill="#1D4ED8" />
              <path d="M14 14 L2 14 A12 12 0 0 1 14 2 Z" fill="#047857" />
              <circle cx="14" cy="14" r="3.4" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.6" />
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
          <motion.div className="intro-wheel-column" {...staggerItem(0.08)}>
            <div className="intro-wheel-box">
              <div className="intro-pointer" aria-hidden="true">
                <svg width="36" height="44" viewBox="0 0 36 44" fill="none">
                  <path
                    d="M18 41 L4 9 C3 6.2 5.1 3 8.2 3 L27.8 3 C30.9 3 33 6.2 32 9 Z"
                    fill="var(--accent)"
                    stroke="#18181B"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <circle cx="18" cy="11" r="3.4" fill="#FFD12A" stroke="#18181B" strokeWidth="1.6" />
                </svg>
              </div>

              <svg className="wheel-brass-ring" viewBox="0 0 400 400" fill="none" aria-hidden="true">
                <defs>
                  <radialGradient id="intro-wheel-sheen" cx="35%" cy="25%" r="70%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
                    <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
                  </radialGradient>
                </defs>
                <circle cx="200" cy="200" r="183" stroke="var(--wheel-rim)" strokeWidth="15" />
                <circle cx="200" cy="200" r="174" stroke="var(--wheel-rim-accent)" strokeWidth="2.5" />
                <circle cx="200" cy="200" r="170" fill="url(#intro-wheel-sheen)" />
              </svg>

              <motion.div className="intro-wheel-rotor" style={{ rotate: rotation }}>
                <svg
                  className="wheel-svg"
                  viewBox="0 0 400 400"
                  role="img"
                  aria-label={`Animated preview wheel showing ${wheelLabels.join(", ")}`}
                >
                  {slices.map(s => (
                    <g key={s.key}>
                      <path
                        d={s.path}
                        fill={s.style.fill}
                        stroke="var(--wheel-rim)"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <text
                        x={s.labelPos.x.toFixed(2)}
                        y={s.labelPos.y.toFixed(2)}
                        fill={s.style.text}
                        fontFamily="var(--font-display)"
                        fontWeight="700"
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
                      r="4"
                      fill="#FFFFFF"
                      stroke="#18181B"
                      strokeWidth="1.6"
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
                <span className="btn-label">{isLoading ? "…" : "Play"}</span>
              </button>
            </div>
          </motion.div>

          <div className="intro-copy-column">
            <motion.div {...staggerItem(0)}>
              <h1 className="editorial-heading">
                <span className="heading-pop">Spin</span> &amp; Know
              </h1>
              <motion.div
                className="brass-rule"
                initial={prefersReducedMotion ? { scaleX: 1, opacity: 0 } : { scaleX: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={
                  prefersReducedMotion
                    ? REDUCED_OPACITY_TRANSITION
                    : { duration: 0.55, delay: 0.12, ease: EASE_EDITORIAL }
                }
              />
            </motion.div>

            <motion.p
              id="intro-deck-status"
              className="intro-status"
              aria-live="polite"
              {...staggerItem(0.1)}
            >
              {isLoading
                ? "Shuffling the tabletop deck…"
                : `${questions.length} clean prompts, ${challengesCount} challenges, ${penaltiesCount} forfeits, and 6 party modes including Sing with a Twist & The Impressionalist.`}
            </motion.p>

            <motion.div className="deck-slot intro-preview-tilt" {...staggerItem(0.18)}>
              <AnimatePresence mode="wait" initial={false}>
                {isLoading || !activePreview ? (
                  <motion.article
                    key="intro-loading"
                    id="intro-preview-card"
                    className="card card-prompt"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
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
                    data-level={activePreview.level}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
                    transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
                  >
                    <p className="prompt-meta">
                      {activePreview.level} · {activePreview.category}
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
                                  duration: 0.4,
                                  delay: 0.08 + i * 0.14,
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
                        ? `${savedPlayers.length} saved friends waiting on your wheel.`
                        : "Gather 2 to 12 friends once you open the table."}
                    </p>
                  </motion.article>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div className="intro-cta-row" {...staggerItem(0.24)}>
              <button
                type="button"
                id="btn-enter-table"
                className="btn btn-primary btn-block"
                disabled={isLoading}
                onClick={onEnterTable}
              >
                <span className="btn-label">
                  {isLoading ? "Loading game deck…" : "Jump to the table"}
                </span>
              </button>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}

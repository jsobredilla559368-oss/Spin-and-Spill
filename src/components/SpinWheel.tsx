import { useEffect, useId, useMemo, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { type SliceColorKey, type WheelSlice } from "../engine/gameEngine";
import { soundEngine } from "../audio/soundEngine";
import { EASE_EDITORIAL } from "../motion/presets";

interface SpinWheelProps {
  slices: readonly WheelSlice[];
  playerCount: number;
  activePlayerId: string | null;
  winnerGlowSliceId?: string | null;
  dualRing?: boolean;
  outerRingLabel?: string;
  innerRingLabel?: string;
  innerSlices?: readonly WheelSlice[];
  innerTargetRotation?: number;
  activeAskerId?: string | null;
  winnerAskerGlowSliceId?: string | null;
  targetRotation: number;
  spinNonce: number;
  isSpinning: boolean;
  interactive: boolean;
  compact?: boolean;
  mini?: boolean;
  brassPointer?: boolean;
  canSpin?: boolean;
  onSpinClick?: () => void;
  onSpinComplete?: () => void;
  onInnerSpinComplete?: () => void;
}

export const SLICE_STYLE_MAP: Record<SliceColorKey, { fill: string; text: string }> = {
  coral: {
    fill: "var(--slice-coral-bg)",
    text: "var(--slice-coral-fg)"
  },
  gold: {
    fill: "var(--slice-gold-bg)",
    text: "var(--slice-gold-fg)"
  },
  cobalt: {
    fill: "var(--slice-cobalt-bg)",
    text: "var(--slice-cobalt-fg)"
  },
  emerald: {
    fill: "var(--slice-emerald-bg)",
    text: "var(--slice-emerald-fg)"
  },
  berry: {
    fill: "var(--slice-berry-bg)",
    text: "var(--slice-berry-fg)"
  },
  teal: {
    fill: "var(--slice-teal-bg)",
    text: "var(--slice-teal-fg)"
  },
  "wildcard-gold": {
    fill: "var(--slice-wildcard-bg)",
    text: "var(--slice-wildcard-fg)"
  },
  "wildcard-doom": {
    fill: "var(--slice-doom-bg)",
    text: "var(--slice-doom-fg)"
  },
  "wildcard-jackpot": {
    fill: "var(--slice-jackpot-bg)",
    text: "var(--slice-jackpot-fg)"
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

function describeRingSlice(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    outerStart.x.toFixed(2),
    outerStart.y.toFixed(2),
    "A",
    outerRadius,
    outerRadius,
    0,
    largeArc,
    1,
    outerEnd.x.toFixed(2),
    outerEnd.y.toFixed(2),
    "L",
    innerEnd.x.toFixed(2),
    innerEnd.y.toFixed(2),
    "A",
    innerRadius,
    innerRadius,
    0,
    largeArc,
    0,
    innerStart.x.toFixed(2),
    innerStart.y.toFixed(2),
    "Z"
  ].join(" ");
}

function truncateLabel(name: string, maxLen: number): string {
  if (name.length <= maxLen) return name;
  return `${name.slice(0, Math.max(3, maxLen - 1))}…`;
}

const MARQUEE_BULBS = Array.from({ length: 16 }, (_, idx) => {
  const pos = polarToCartesian(180, 180, 165, idx * (360 / 16));
  return { idx, x: pos.x, y: pos.y };
});

export function SpinWheel({
  slices,
  playerCount,
  activePlayerId,
  winnerGlowSliceId = null,
  dualRing = false,
  outerRingLabel = "Outer: Answers",
  innerRingLabel = "Inner: Asks",
  innerSlices = [],
  innerTargetRotation = 0,
  activeAskerId = null,
  winnerAskerGlowSliceId = null,
  targetRotation,
  spinNonce,
  isSpinning,
  interactive,
  compact = false,
  mini = false,
  brassPointer = true,
  canSpin = true,
  onSpinClick,
  onSpinComplete,
  onInnerSpinComplete
}: SpinWheelProps) {
  const prefersReducedMotion = useReducedMotion();
  const sheenId = useId();
  const rotation = useMotionValue(targetRotation);
  const innerRotation = useMotionValue(innerTargetRotation);
  const pointerAngle = useSpring(0, { stiffness: 520, damping: 20 });

  const onCompleteRef = useRef(onSpinComplete);
  onCompleteRef.current = onSpinComplete;

  const onInnerCompleteRef = useRef(onInnerSpinComplete);
  onInnerCompleteRef.current = onInnerSpinComplete;

  const isSpinningRef = useRef(isSpinning);
  isSpinningRef.current = isSpinning;

  const lastPegRef = useRef(-1);
  const pointerResetTimer = useRef<number | null>(null);

  useEffect(() => {
    if (slices.length === 0) return;
    const sliceAngle = 360 / slices.length;

    const unsubscribe = rotation.on("change", latest => {
      if (!isSpinningRef.current || prefersReducedMotion) return;
      const norm = ((latest % 360) + 360) % 360;
      const pegIndex = Math.floor(norm / sliceAngle);
      if (pegIndex !== lastPegRef.current) {
        lastPegRef.current = pegIndex;
        pointerAngle.set(-22);
        soundEngine.playPegTick();
        if (pointerResetTimer.current !== null) {
          window.clearTimeout(pointerResetTimer.current);
        }
        pointerResetTimer.current = window.setTimeout(() => {
          pointerAngle.set(0);
        }, 55);
      }
    });

    return () => {
      unsubscribe();
      if (pointerResetTimer.current !== null) {
        window.clearTimeout(pointerResetTimer.current);
      }
    };
  }, [slices.length, prefersReducedMotion, pointerAngle, rotation]);

  useEffect(() => {
    if (spinNonce === 0) {
      rotation.set(targetRotation);
      innerRotation.set(innerTargetRotation);
      return;
    }

    if (prefersReducedMotion) {
      rotation.set(targetRotation);
      innerRotation.set(innerTargetRotation);
      pointerAngle.set(0);
      if (dualRing) {
        onInnerCompleteRef.current?.();
      }
      onCompleteRef.current?.();
      return;
    }

    lastPegRef.current = -1;
    const outerControls = animate(rotation, targetRotation, {
      duration: 6.5,
      ease: [0.16, 1, 0.28, 1],
      onComplete: () => {
        pointerAngle.set(0);
        onCompleteRef.current?.();
      }
    });

    const innerControls = dualRing
      ? animate(innerRotation, innerTargetRotation, {
          duration: 5.1,
          ease: [0.16, 1, 0.28, 1],
          onComplete: () => {
            onInnerCompleteRef.current?.();
          }
        })
      : null;

    return () => {
      outerControls.stop();
      innerControls?.stop();
    };
  }, [
    spinNonce,
    targetRotation,
    innerTargetRotation,
    dualRing,
    prefersReducedMotion,
    rotation,
    innerRotation,
    pointerAngle
  ]);

  const renderedSlices = useMemo(() => {
    if (slices.length === 0) return [];
    const cx = 180;
    const cy = 180;
    const r = 154;
    const innerR = 100;
    const sliceAngle = 360 / slices.length;
    const maxChars = dualRing
      ? slices.length >= 11
        ? 7
        : slices.length >= 8
          ? 9
          : 12
      : slices.length >= 11
        ? 8
        : slices.length >= 8
          ? 10
          : 14;
    const fontSize = dualRing
      ? slices.length >= 11
        ? 11.5
        : slices.length >= 8
          ? 13
          : 15
      : slices.length >= 11
        ? 12.5
        : slices.length >= 8
          ? 14
          : 16.5;
    const labelRadius = dualRing ? 127 : slices.length >= 9 ? 105 : 96;

    return slices.map((slice, idx) => {
      const startAngle = idx * sliceAngle;
      const endAngle = (idx + 1) * sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      const pegPos = polarToCartesian(cx, cy, r, startAngle);
      const labelPos = polarToCartesian(cx, cy, labelRadius, midAngle);
      const textRot = midAngle > 180 ? midAngle + 90 : midAngle - 90;

      return {
        slice,
        style: SLICE_STYLE_MAP[slice.colorKey],
        path: dualRing
          ? describeRingSlice(cx, cy, innerR, r, startAngle, endAngle)
          : describeWedge(cx, cy, r, startAngle, endAngle),
        pegPos,
        labelPos,
        textRot,
        fontSize,
        labelText: truncateLabel(slice.label, maxChars),
        isActive: slice.playerId ? slice.playerId === activePlayerId : false,
        isWinningGlow: Boolean(winnerGlowSliceId && slice.id === winnerGlowSliceId)
      };
    });
  }, [slices, dualRing, activePlayerId, winnerGlowSliceId]);

  const renderedInnerSlices = useMemo(() => {
    if (!dualRing || innerSlices.length === 0) return [];
    const cx = 180;
    const cy = 180;
    const innerR = 40;
    const outerR = 95;
    const sliceAngle = 360 / innerSlices.length;
    const maxChars = innerSlices.length >= 10 ? 6 : innerSlices.length >= 7 ? 8 : 10;
    const fontSize = innerSlices.length >= 10 ? 10.5 : innerSlices.length >= 7 ? 11.5 : 13;
    const labelRadius = 67.5;

    return innerSlices.map((slice, idx) => {
      const startAngle = idx * sliceAngle;
      const endAngle = (idx + 1) * sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      const labelPos = polarToCartesian(cx, cy, labelRadius, midAngle);
      const textRot = midAngle > 180 ? midAngle + 90 : midAngle - 90;

      return {
        slice,
        style: SLICE_STYLE_MAP[slice.colorKey],
        path: describeRingSlice(cx, cy, innerR, outerR, startAngle, endAngle),
        labelPos,
        textRot,
        fontSize,
        labelText: truncateLabel(slice.label, maxChars),
        isActive: slice.playerId ? slice.playerId === activeAskerId : false,
        isWinningGlow: Boolean(winnerAskerGlowSliceId && slice.id === winnerAskerGlowSliceId)
      };
    });
  }, [dualRing, innerSlices, activeAskerId, winnerAskerGlowSliceId]);

  const ariaLabel =
    slices.length > 0
      ? dualRing
        ? `Concentric Truth or Dare twin wheel with ${slices.length} players. Outer ring picks who answers, inner ring picks who asks: ${slices.map(s => s.fullLabel).join(", ")}`
        : `Spin wheel with ${slices.length} slices: ${slices.map(s => s.fullLabel).join(", ")}`
      : dualRing
        ? "Concentric Truth or Dare twin wheel waiting for players"
        : "Spin wheel waiting for players";

  const stageCls = mini
    ? "wheel-stage-box is-mini"
    : compact
      ? "wheel-stage-box is-compact"
      : "wheel-stage-box";

  return (
    <div className={mini ? "wheel-assembly is-mini" : "wheel-assembly"}>
      <div className={stageCls}>
        <motion.div
          className="wheel-pointer-hinge"
          style={{ rotate: pointerAngle }}
          aria-hidden="true"
        >
          <svg width="36" height="44" viewBox="0 0 36 44" fill="none">
            <path
              d="M18 41 L4 9 C3 6.2 5.1 3 8.2 3 L27.8 3 C30.9 3 33 6.2 32 9 Z"
              fill={brassPointer ? "var(--accent)" : "var(--gold)"}
              stroke="#18181B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <circle cx="18" cy="11" r="3.4" fill="#FFD12A" stroke="#18181B" strokeWidth="1.6" />
          </svg>
        </motion.div>

        <svg className="wheel-brass-ring" viewBox="0 0 360 360" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={sheenId} cx="35%" cy="25%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
            </radialGradient>
          </defs>

          <circle
            cx="180"
            cy="180"
            r="165"
            stroke="var(--wheel-rim)"
            strokeWidth="14"
          />
          <circle
            cx="180"
            cy="180"
            r="156.5"
            stroke="var(--wheel-rim-accent)"
            strokeWidth="2.5"
          />

          {MARQUEE_BULBS.map(b => (
            <circle
              key={`bulb-${b.idx}`}
              cx={b.x.toFixed(2)}
              cy={b.y.toFixed(2)}
              r="3.2"
              className={
                isSpinning && !prefersReducedMotion
                  ? "wheel-bulb is-chasing"
                  : b.idx % 2 === 0
                    ? "wheel-bulb is-gold"
                    : "wheel-bulb is-cream"
              }
              style={
                isSpinning && !prefersReducedMotion
                  ? { animationDelay: `${(b.idx % 4) * 0.13}s` }
                  : undefined
              }
            />
          ))}

          <circle
            cx="180"
            cy="180"
            r="154"
            fill={`url(#${sheenId})`}
          />

          {dualRing ? (
            <>
              <circle
                cx="180"
                cy="180"
                r="98.5"
                stroke="var(--wheel-rim)"
                strokeWidth="6.5"
              />
              <circle
                cx="180"
                cy="180"
                r="98.5"
                stroke="var(--gold)"
                strokeWidth="2.2"
              />
              <path
                d="M180 110 L172 93 L188 93 Z"
                fill="var(--cobalt)"
                stroke="#18181B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </>
          ) : null}
        </svg>

        {dualRing ? (
          <motion.div className="wheel-inner-rotor" style={{ rotate: innerRotation }} aria-hidden="true">
            <svg className="wheel-svg" viewBox="0 0 360 360">
              {innerSlices.length === 0 ? (
                <circle
                  cx="180"
                  cy="180"
                  r="95"
                  fill="var(--bg-subtle)"
                  stroke="var(--wheel-rim)"
                  strokeWidth="2"
                />
              ) : innerSlices.length === 1 ? (
                <>
                  <circle
                    cx="180"
                    cy="180"
                    r="95"
                    fill="var(--slice-cobalt-bg)"
                    stroke="var(--wheel-rim)"
                    strokeWidth="2"
                  />
                  <text
                    x="180"
                    y="113"
                    fill="var(--slice-cobalt-fg)"
                    fontFamily="var(--font-display)"
                    fontWeight="700"
                    fontSize="14"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {truncateLabel(innerSlices[0].label, 10)}
                  </text>
                </>
              ) : (
                renderedInnerSlices.map(s => (
                  <g key={`inner-${s.slice.id}`}>
                    <path
                      d={s.path}
                      fill={s.style.fill}
                      stroke="var(--wheel-rim)"
                      strokeWidth={s.isActive ? "2.6" : "1.8"}
                      strokeLinejoin="round"
                    />
                    {s.isWinningGlow && !prefersReducedMotion ? (
                      <motion.path
                        d={s.path}
                        fill="var(--winner-glow)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.85, 0.25, 0] }}
                        transition={{ duration: 1.0, ease: EASE_EDITORIAL }}
                      />
                    ) : null}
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
                      {s.labelText}
                    </text>
                  </g>
                ))
              )}
            </svg>
          </motion.div>
        ) : null}

        <motion.div className="wheel-rotor-wrap" style={{ rotate: rotation }}>
          <svg className="wheel-svg" viewBox="0 0 360 360" role="img" aria-label={ariaLabel}>
            {slices.length === 0 ? (
              <circle
                cx="180"
                cy="180"
                r="154"
                fill="var(--bg-subtle)"
                stroke="var(--wheel-rim)"
                strokeWidth="2"
              />
            ) : slices.length === 1 ? (
              <>
                {dualRing ? (
                  <path
                    d={describeRingSlice(180, 180, 100, 154, 0, 359.9)}
                    fill="var(--slice-coral-bg)"
                    stroke="var(--wheel-rim)"
                    strokeWidth="2"
                  />
                ) : (
                  <circle
                    cx="180"
                    cy="180"
                    r="154"
                    fill="var(--slice-coral-bg)"
                    stroke="var(--wheel-rim)"
                    strokeWidth="2"
                  />
                )}
                <text
                  x="180"
                  y={dualRing ? "54" : "96"}
                  fill="var(--slice-coral-fg)"
                  fontFamily="var(--font-display)"
                  fontWeight="700"
                  fontSize={dualRing ? "15" : "18"}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {truncateLabel(slices[0].label, 14)}
                </text>
              </>
            ) : (
              <>
                {renderedSlices.map(s => (
                  <g key={s.slice.id}>
                    <path
                      d={s.path}
                      fill={s.style.fill}
                      stroke="var(--wheel-rim)"
                      strokeWidth={s.isActive || s.slice.kind === "wildcard" ? "2.6" : "2"}
                      strokeLinejoin="round"
                    />
                    {s.isWinningGlow && !prefersReducedMotion ? (
                      <motion.path
                        d={s.path}
                        fill="var(--winner-glow)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.85, 0.25, 0] }}
                        transition={{ duration: 1.0, ease: EASE_EDITORIAL }}
                      />
                    ) : null}
                    <text
                      x={s.labelPos.x.toFixed(2)}
                      y={s.labelPos.y.toFixed(2)}
                      fill={s.style.text}
                      fontFamily="var(--font-display)"
                      fontWeight="700"
                      fontSize={s.slice.kind === "wildcard" ? Math.max(11, s.fontSize - 1.5) : s.fontSize}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${s.textRot.toFixed(2)} ${s.labelPos.x.toFixed(2)} ${s.labelPos.y.toFixed(2)})`}
                    >
                      {s.labelText}
                    </text>
                  </g>
                ))}

                {renderedSlices.map(s => (
                  <circle
                    key={`peg-${s.slice.id}`}
                    cx={s.pegPos.x.toFixed(2)}
                    cy={s.pegPos.y.toFixed(2)}
                    r="3.8"
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="1.6"
                  />
                ))}
              </>
            )}
          </svg>
        </motion.div>

        {interactive ? (
          <button
            type="button"
            className={dualRing ? "wheel-center-btn is-dual" : "wheel-center-btn"}
            aria-label={dualRing ? "Spin the twin wheel" : "Spin the wheel"}
            disabled={isSpinning || !canSpin}
            onClick={onSpinClick}
          >
            <span className="btn-label">{isSpinning ? "…" : "Spin"}</span>
          </button>
        ) : (
          <div className="wheel-center-badge" aria-hidden="true">
            {playerCount}/12
          </div>
        )}
      </div>

      {dualRing ? (
        <div className="wheel-ring-legend" aria-label="Twin wheel ring guide">
          <span className="legend-pill is-answer">{outerRingLabel}</span>
          <span className="legend-pill is-ask">{innerRingLabel}</span>
        </div>
      ) : null}
    </div>
  );
}

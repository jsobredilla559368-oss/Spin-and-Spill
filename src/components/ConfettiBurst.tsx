import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ConfettiBurstProps {
  burstKey: number;
  intensity?: "win" | "round" | "casino-gold" | "doom" | "jackpot";
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  angle: number;
  spin: number;
  alpha: number;
  shape: "rect" | "diamond";
}

const CONFETTI_COLORS = [
  "#FF4D2D",
  "#FFB703",
  "#2563EB",
  "#10B981",
  "#E11D48",
  "#06B6D4"
] as const;

const CASINO_GOLD_COLORS = [
  "#FFD12A",
  "#FFB703",
  "#FFF1C2",
  "#10B981",
  "#F59E0B",
  "#FFFFFF"
] as const;

const DOOM_COLORS = [
  "#FF3B30",
  "#D93218",
  "#18181B",
  "#FFB703",
  "#991B1B",
  "#FF6B4A"
] as const;

const JACKPOT_COLORS = [
  "#0E2A5C",
  "#38BDF8",
  "#E0F2FE",
  "#FFFFFF",
  "#FFD12A",
  "#60A5FA"
] as const;

export function ConfettiBurst({ burstKey, intensity = "win" }: ConfettiBurstProps) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count =
      intensity === "round"
        ? 84
        : intensity === "jackpot"
          ? 76
          : intensity === "casino-gold"
            ? 70
            : intensity === "doom"
              ? 56
              : 46;
    const palette =
      intensity === "jackpot"
        ? JACKPOT_COLORS
        : intensity === "casino-gold"
          ? CASINO_GOLD_COLORS
          : intensity === "doom"
            ? DOOM_COLORS
            : CONFETTI_COLORS;
    const originX = width * 0.5;
    const originY = intensity === "round" ? height * 0.34 : height * 0.3;

    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, idx) => {
      const spread = (Math.random() - 0.5) * Math.PI * (intensity === "doom" ? 1.55 : 1.15);
      const speed =
        (intensity === "round" || intensity === "casino-gold" || intensity === "jackpot" ? 7.6 : 6.4) +
        Math.random() * 6.5;
      return {
        x: originX + (Math.random() - 0.5) * 90,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.sin(spread) * speed,
        vy: -Math.cos(spread) * speed - Math.random() * 2.5,
        w: 7 + Math.random() * 6,
        h: 10 + Math.random() * 7,
        color: palette[idx % palette.length],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.28,
        alpha: 1,
        shape:
          intensity === "casino-gold" ||
          intensity === "doom" ||
          intensity === "jackpot" ||
          idx % 3 === 0
            ? "diamond"
            : "rect"
      };
    });

    const startedAt = performance.now();
    const maxDurationMs = intensity === "round" ? 2300 : 1850;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      const fadeStart = maxDurationMs * 0.65;

      for (const p of pieces) {
        p.vy += 0.28;
        p.vx *= 0.988;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        if (elapsed > fadeStart) {
          p.alpha = Math.max(0, 1 - (elapsed - fadeStart) / (maxDurationMs - fadeStart));
        }

        if (p.alpha > 0.02 && p.y < height + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          if (p.shape === "diamond") {
            ctx.beginPath();
            ctx.moveTo(0, -p.h / 2);
            ctx.lineTo(p.w / 2, 0);
            ctx.lineTo(0, p.h / 2);
            ctx.lineTo(-p.w / 2, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        }
      }

      if (alive > 0 && elapsed < maxDurationMs) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [burstKey, intensity, prefersReducedMotion]);

  if (prefersReducedMotion || burstKey === 0) return null;

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}

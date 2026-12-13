import type { EngineFullState } from "../engine/gameEngine";
import { extractYoutubeVideoId } from "../utils/youtube";
import { REACTION_OPTIONS, type ClientAction, type ReactionCode } from "./roomTypes";

// Strip ASCII C0/C1 control characters and Unicode bidi-override spoofing chars
const UNSAFE_CHARS_RE = /[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

export function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(UNSAFE_CHARS_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, Math.max(0, maxLen));
}

const VALID_REACTION_CODES = new Set<string>(REACTION_OPTIONS.map(opt => opt.code));

export function isValidReactionCode(code: unknown): code is ReactionCode {
  return typeof code === "string" && VALID_REACTION_CODES.has(code);
}

const VALID_GENDERS = new Set(["Prefer not to say", "Female", "Male", "Non-binary"]);
const VALID_VOTE_CHOICES = new Set(["loved", "interesting", "wantMore"]);

/**
 * Runtime schema validator for incoming network ClientAction payloads so malformed
 * or maliciously crafted WebSocket frames are rejected before touching the game engine.
 */
export function validateClientAction(raw: unknown): raw is ClientAction {
  if (!raw || typeof raw !== "object") return false;
  const a = raw as Record<string, unknown>;
  if (typeof a.type !== "string") return false;

  switch (a.type) {
    case "spin":
    case "flip-wildcard":
    case "use-shield":
    case "answered":
    case "next-double":
    case "cant-answer":
    case "new-question":
    case "challenge-done":
    case "switch-challenge":
    case "penalty-done":
    case "next-penalty":
    case "swap-penalty":
    case "king-confirm-peek":
    case "king-enter-decree":
    case "king-dare-spark":
    case "king-clear-spark":
    case "king-reveal":
    case "king-complete":
    case "carrot-peek-open":
    case "carrot-peek-close":
    case "carrot-clear-spark":
    case "carrot-swap":
    case "carrot-open-all":
    case "carrot-forfeit":
    case "carrot-continue":
    case "sing-pull":
    case "sing-roll-done":
    case "sing-reroll":
    case "sing-nailed":
    case "imp-snap":
    case "imp-recast":
    case "imp-twist":
    case "imp-clear-twist":
    case "imp-oscar":
    case "reveal-vote":
    case "finish-vote":
    case "skip-vote":
    case "next-round":
    case "become-spectator":
    case "leave-room":
      return true;

    case "resolve-wildcard":
      return a.choice === undefined || a.choice === "penalty" || a.choice === "questions";

    case "assign-wildcard-victim":
    case "use-power-deflect":
    case "assign-passed-player":
      return typeof a.targetPlayerId === "string" && a.targetPlayerId.length > 0 && a.targetPlayerId.length <= 64;

    case "tod-choose":
    case "tod-complete":
      return a.choice === "truth" || a.choice === "dare";

    case "king-pick-slip":
      return typeof a.slipId === "string" && a.slipId.length > 0 && a.slipId.length <= 64;

    case "king-toggle-num":
      return (
        typeof a.secretNumber === "number" &&
        Number.isInteger(a.secretNumber) &&
        a.secretNumber >= 1 &&
        a.secretNumber <= 12
      );

    case "carrot-timer":
      return a.seconds === 15 || a.seconds === 30 || a.seconds === 60;

    case "carrot-bluff-spark":
      return a.role === "bluffer" || a.role === "swapper";

    case "carrot-lock":
      return a.reason === "timeout" || a.reason === "early";

    case "carrot-open-box":
      return a.owner === "bluffer" || a.owner === "swapper";

    case "sing-override-yt":
      return (
        typeof a.rawInput === "string" &&
        a.rawInput.length <= 240 &&
        Boolean(extractYoutubeVideoId(a.rawInput))
      );

    case "cast-vote":
      return typeof a.choice === "string" && VALID_VOTE_CHOICES.has(a.choice);

    case "join-as-player":
      return (
        typeof a.name === "string" &&
        sanitizeText(a.name, 20).length > 0 &&
        typeof a.gender === "string" &&
        VALID_GENDERS.has(a.gender)
      );

    default:
      return false;
  }
}

export interface RateLimiter {
  allow: (key: string, now?: number) => boolean;
  reset: () => void;
}

/**
 * Lightweight sliding-window rate limiter per clientId to mitigate chat, reaction,
 * and action flood DoS over public Broadcast channels.
 */
export function createRateLimiter(maxEvents: number, windowMs: number): RateLimiter {
  const buckets = new Map<string, number[]>();

  return {
    allow(key: string, now = Date.now()): boolean {
      const cutoff = now - windowMs;
      const existing = buckets.get(key) ?? [];
      const recent = existing.filter(ts => ts > cutoff);
      if (recent.length >= maxEvents) {
        buckets.set(key, recent);
        return false;
      }
      recent.push(now);
      buckets.set(key, recent);
      if (buckets.size > 64) {
        for (const [k, list] of buckets.entries()) {
          if (list.every(ts => ts <= cutoff)) {
            buckets.delete(k);
          }
        }
      }
      return true;
    },
    reset() {
      buckets.clear();
    }
  };
}

/**
 * Redacts unrevealed secret-mode fields (King's Game undrawn/unrevealed slips &
 * Carrot in a Box hidden box placement) before broadcasting RoomSyncPacket publicly
 * so players cannot inspect WebSocket frames in DevTools to cheat.
 */
export function redactFullStateForPublicSync(fullState: EngineFullState): EngineFullState {
  const redactedKings = fullState.kingsState
    ? {
        ...fullState.kingsState,
        slips: fullState.kingsState.slips.map(slip => {
          const isPublicKing =
            slip.role === "king" && fullState.kingsState!.phase !== "draw";
          const isPublicRevealedSubject =
            fullState.kingsState!.phase === "act" &&
            slip.secretNumber !== null &&
            fullState.kingsState!.calledNumbers.includes(slip.secretNumber);
          if (isPublicKing || isPublicRevealedSubject) {
            return { ...slip };
          }
          return {
            ...slip,
            role: "number" as const,
            secretNumber: null
          };
        })
      }
    : null;

  const hideCarrotSecret = Boolean(
    fullState.carrotState &&
      (fullState.carrotState.phase === "peek-guard" ||
        fullState.carrotState.phase === "peek-open" ||
        fullState.carrotState.phase === "bluff")
  );

  const redactedCarrot = fullState.carrotState
    ? {
        ...fullState.carrotState,
        carrotInitialBox: hideCarrotSecret ? null : fullState.carrotState.carrotInitialBox,
        finalCarrotHolder: hideCarrotSecret ? null : fullState.carrotState.finalCarrotHolder
      }
    : null;

  return {
    ...fullState,
    kingDealAssignments: [],
    kingsState: redactedKings,
    carrotState: redactedCarrot
  };
}

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  createGameEngine,
  type CarrotBluffItem,
  type ChallengeItem,
  type ImpressionItem,
  type KingDareItem,
  type PenaltyItem,
  type QuestionItem,
  type SingSongItem,
  type SingTwistItem,
  type WildcardCardItem
} from "../engine/gameEngine";
import {
  aggregateLiveVotes,
  buildRoomInviteUrl,
  canClientPerformAction,
  electHostClientId,
  generateRoomCode,
  getActiveTurnOwner,
  normalizeRoomCode,
  parseRoomCodeFromSearch
} from "./permissions";
import type { RoomPresenceMember } from "./roomTypes";
import {
  createRateLimiter,
  isValidReactionCode,
  redactFullStateForPublicSync,
  sanitizeText,
  validateClientAction
} from "./security";

const questions = JSON.parse(readFileSync(resolve(process.cwd(), "questions.json"), "utf8")) as QuestionItem[];
const penalties = JSON.parse(readFileSync(resolve(process.cwd(), "penalties.json"), "utf8")) as PenaltyItem[];
const challenges = JSON.parse(readFileSync(resolve(process.cwd(), "challenges.json"), "utf8")) as ChallengeItem[];
const kingDares = JSON.parse(readFileSync(resolve(process.cwd(), "kingDares.json"), "utf8")) as KingDareItem[];
const carrotBluffs = JSON.parse(readFileSync(resolve(process.cwd(), "carrotBluffs.json"), "utf8")) as CarrotBluffItem[];
const singSongs = JSON.parse(readFileSync(resolve(process.cwd(), "singSongs.json"), "utf8")) as SingSongItem[];
const singTwists = JSON.parse(readFileSync(resolve(process.cwd(), "singTwists.json"), "utf8")) as SingTwistItem[];
const impressions = JSON.parse(readFileSync(resolve(process.cwd(), "impressions.json"), "utf8")) as ImpressionItem[];
const wildcards = JSON.parse(readFileSync(resolve(process.cwd(), "wildcards.json"), "utf8")) as WildcardCardItem[];

describe("Spin & Know live multiplayer core", () => {
  it("generates unambiguous 6-char room codes, builds invite URLs, and parses ?room= params", () => {
    const code = generateRoomCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(normalizeRoomCode("ab-12 cd!!")).toBe("AB12CD");

    const invite = buildRoomInviteUrl(code, "https://spin-and-spill.vercel.app");
    expect(invite).toBe(`https://spin-and-spill.vercel.app/?room=${code}`);
    expect(parseRoomCodeFromSearch(`?room=${code.toLowerCase()}&foo=bar`)).toBe(code);
    expect(parseRoomCodeFromSearch("?room=ab")).toBeNull();
  });

  it("elects deterministic Host failover to earliest-joined non-spectator and preserves full engine state including carried Shields & Deflects", () => {
    const members: RoomPresenceMember[] = [
      { clientId: "c-host", name: "Maya", gender: "Female", joinedAt: 100, isSpectator: false },
      { clientId: "c-spec", name: "Spec", gender: "Prefer not to say", joinedAt: 150, isSpectator: true },
      { clientId: "c-leo", name: "Leo", gender: "Male", joinedAt: 200, isSpectator: false },
      { clientId: "c-sam", name: "Sam", gender: "Non-binary", joinedAt: 300, isSpectator: false }
    ];

    expect(electHostClientId(members, "c-host")).toBe("c-host");
    // Host disconnects -> Leo (earliest non-spectator) becomes Host, NOT Spec!
    const remaining = members.filter(m => m.clientId !== "c-host");
    expect(electHostClientId(remaining, "c-host")).toBe("c-leo");

    // Verify full-state export/hydrate preserves players, Round 2 Shields + Deflects, and active cards seamlessly
    const boostCard = wildcards.find(c => c.mechanic === "jackpot-shield-boost")!;
    let engRef: ReturnType<typeof createGameEngine> | null = null;
    const hostEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      wildcards: [boostCard],
      randomInt: max => {
        if (max === 6 && engRef) {
          const idx = engRef.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "jackpot");
          if (idx >= 0) return idx;
        }
        return 0;
      }
    });
    engRef = hostEngine;
    hostEngine.addPlayer("Maya", "Female");
    hostEngine.addPlayer("Leo", "Male");
    hostEngine.addPlayer("Sam", "Non-binary");
    hostEngine.setLevel("Hot Seat");
    hostEngine.spinWheel();
    hostEngine.flipWildcardCard();
    hostEngine.resolveWildcardCard();
    hostEngine.startNextRound(); // Round 2 with Maya carrying 1 Shield + 1 Deflect!

    const exported = hostEngine.exportFullState();
    const promotedHostEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      wildcards
    });
    promotedHostEngine.hydrateFullState(exported);

    const restoredSnap = promotedHostEngine.getSnapshot();
    expect(restoredSnap.roundNumber).toBe(2);
    expect(restoredSnap.selectedLevel).toBe("Hot Seat");
    expect(restoredSnap.players[0].shields).toBe(1);
    expect(restoredSnap.players[0].deflects).toBe(1);
  });

  it("enforces turn-aware permissions across modes, Host override, and live per-device voting", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      wildcards,
      randomInt: () => 0
    });
    engine.setFunModes({ wildcards: false, challenges: false });
    const p1 = engine.addPlayer("Maya", "Female").player!;
    const p2 = engine.addPlayer("Leo", "Male").player!;
    const p3 = engine.addPlayer("Sam", "Non-binary").player!;
    const map = { "c-maya": p1.id, "c-leo": p2.id, "c-sam": p3.id };

    // Question Deck: Maya's turn
    engine.spinWheel();
    const qSnap = engine.getSnapshot();
    expect(qSnap.activePlayer?.id).toBe(p1.id);
    expect(canClientPerformAction("c-maya", { type: "answered" }, qSnap, map, "c-leo", false)).toBe(true);
    expect(canClientPerformAction("c-sam", { type: "answered" }, qSnap, map, "c-leo", false)).toBe(false);
    // Host cannot hijack active online player unless Host override is toggled ON
    expect(canClientPerformAction("c-leo", { type: "answered" }, qSnap, map, "c-leo", false)).toBe(false);
    expect(canClientPerformAction("c-leo", { type: "answered" }, qSnap, map, "c-leo", true)).toBe(true);
    // Everyone can vote anytime!
    expect(canClientPerformAction("c-sam", { type: "cast-vote", choice: "loved" }, qSnap, map, "c-leo", false)).toBe(true);

    // Carrot in a Box: Bluffer controls peek, Swapper controls swap!
    engine.setGameMode("carrot-in-a-box");
    engine.spinWheel();
    const cSnap = engine.getSnapshot();
    const blufferClient = Object.entries(map).find(([, pid]) => pid === cSnap.carrotState!.blufferId)![0];
    const swapperClient = Object.entries(map).find(([, pid]) => pid === cSnap.carrotState!.swapperId)![0];
    expect(getActiveTurnOwner(cSnap).ownerPlayerId).toBe(cSnap.carrotState!.blufferId);
    expect(canClientPerformAction(blufferClient, { type: "carrot-peek-open" }, cSnap, map, "c-leo", false)).toBe(true);
    expect(canClientPerformAction(swapperClient, { type: "carrot-peek-open" }, cSnap, map, "c-leo", false)).toBe(false);

    engine.openCarrotPeek();
    engine.closeCarrotPeek();
    const bluffSnap = engine.getSnapshot();
    expect(canClientPerformAction(swapperClient, { type: "carrot-swap" }, bluffSnap, map, "c-leo", false)).toBe(true);
    expect(canClientPerformAction(blufferClient, { type: "carrot-swap" }, bluffSnap, map, "c-leo", false)).toBe(false);

    // Live voting tally aggregates cleanly (1 vote per client)
    const totals = aggregateLiveVotes({
      active: true,
      revealed: false,
      votesByClient: {
        "c-maya": "loved",
        "c-leo": "loved",
        "c-sam": "wantMore"
      }
    });
    expect(totals).toEqual({ loved: 2, interesting: 0, wantMore: 1 });
  });

  it("redacts hidden Carrot box placement and unrevealed King's Game slips from public RoomSyncPacket fullState", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      wildcards,
      randomInt: () => 0
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.addPlayer("Sam", "Non-binary");

    // 1. Carrot in a Box during peek-guard / bluff hides carrotInitialBox & finalCarrotHolder
    engine.setGameMode("carrot-in-a-box");
    engine.spinWheel();
    const rawCarrot = engine.exportFullState();
    expect(rawCarrot.carrotState?.carrotInitialBox).not.toBeNull();
    const redactedCarrot = redactFullStateForPublicSync(rawCarrot);
    expect(redactedCarrot.carrotState?.carrotInitialBox).toBeNull();
    expect(redactedCarrot.carrotState?.finalCarrotHolder).toBeNull();

    // Once locked into unbox, reveal data is included so everyone can open lids in sync
    engine.openCarrotPeek();
    engine.closeCarrotPeek();
    engine.lockCarrotBoxes();
    const unboxRedacted = redactFullStateForPublicSync(engine.exportFullState());
    expect(unboxRedacted.carrotState?.carrotInitialBox).not.toBeNull();

    // 2. King's Game strips kingDealAssignments & unrevealed slip roles/numbers during draw
    engine.setGameMode("kings-game");
    const rawKings = engine.exportFullState();
    expect(rawKings.kingDealAssignments.length).toBe(3);
    const redactedKings = redactFullStateForPublicSync(rawKings);
    expect(redactedKings.kingDealAssignments).toEqual([]);
    for (const slip of redactedKings.kingsState!.slips) {
      expect(slip.role).toBe("number");
      expect(slip.secretNumber).toBeNull();
    }
  });

  it("validates ClientAction schemas, strips unsafe control/bidi chars, and enforces sliding-window rate limits", () => {
    expect(sanitizeText("  Maya\u202E\u0000\n  Rules!  ", 20)).toBe("Maya Rules!");
    expect(isValidReactionCode("fire")).toBe(true);
    expect(isValidReactionCode("<script>")).toBe(false);

    expect(validateClientAction({ type: "leave-room" })).toBe(true);
    expect(validateClientAction({ type: "sing-override-yt", rawInput: "https://youtu.be/dQw4w9WgXcQ" })).toBe(true);
    // Reject malicious JS URLs, bogus action types, and out-of-range fields
    expect(validateClientAction({ type: "sing-override-yt", rawInput: "javascript:alert(1)" })).toBe(false);
    expect(validateClientAction({ type: "king-toggle-num", secretNumber: 999 })).toBe(false);
    expect(validateClientAction({ type: "cast-vote", choice: "__proto__" })).toBe(false);
    expect(validateClientAction({ type: "admin-hack" })).toBe(false);

    const limiter = createRateLimiter(3, 5000);
    expect(limiter.allow("c-1", 1000)).toBe(true);
    expect(limiter.allow("c-1", 1200)).toBe(true);
    expect(limiter.allow("c-1", 1400)).toBe(true);
    expect(limiter.allow("c-1", 1600)).toBe(false); // 4th in 5s window blocked!
    expect(limiter.allow("c-1", 6500)).toBe(true); // Recovers after 5s window
  });

  it("cleanly removes a departing player's name tag and resets active Casino/Carrot turns without soft-locking", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      wildcards,
      randomInt: () => 0
    });
    const p1 = engine.addPlayer("Maya", "Female").player!;
    const p2 = engine.addPlayer("Leo", "Male").player!;
    engine.addPlayer("Sam", "Non-binary");

    engine.setGameMode("carrot-in-a-box");
    engine.spinWheel();
    const blufferId = engine.getSnapshot().carrotState!.blufferId!;
    expect(engine.removePlayer(blufferId)).toBe(true);
    const afterLeave = engine.getSnapshot();
    expect(afterLeave.players.some(p => p.id === blufferId)).toBe(false);
    expect(afterLeave.carrotState?.phase).toBe("idle");
    expect(afterLeave.canStart).toBe(true);
    expect(canClientPerformAction("c-guest", { type: "leave-room" }, afterLeave, {}, "c-host", false)).toBe(true);
    expect(p1.id).not.toBe(p2.id);
  });
});

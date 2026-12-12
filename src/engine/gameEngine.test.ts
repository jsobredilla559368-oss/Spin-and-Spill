import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  LEVELS,
  MAX_PLAYERS,
  assignSliceColors,
  buildWheelSlices,
  computeRoundBadges,
  createGameEngine,
  getPronouns,
  validatePlayerName,
  type CarrotBluffItem,
  type ChallengeItem,
  type ImpressionItem,
  type KingDareItem,
  type PenaltyItem,
  type Player,
  type QuestionItem,
  type SingSongItem,
  type SingTwistItem,
  type WildcardCardItem
} from "./gameEngine";

const questions = JSON.parse(
  readFileSync(resolve(process.cwd(), "questions.json"), "utf8")
) as QuestionItem[];

const penalties = JSON.parse(
  readFileSync(resolve(process.cwd(), "penalties.json"), "utf8")
) as PenaltyItem[];

const challenges = JSON.parse(
  readFileSync(resolve(process.cwd(), "challenges.json"), "utf8")
) as ChallengeItem[];

const kingDares = JSON.parse(
  readFileSync(resolve(process.cwd(), "kingDares.json"), "utf8")
) as KingDareItem[];

const carrotBluffs = JSON.parse(
  readFileSync(resolve(process.cwd(), "carrotBluffs.json"), "utf8")
) as CarrotBluffItem[];

const singSongs = JSON.parse(
  readFileSync(resolve(process.cwd(), "singSongs.json"), "utf8")
) as SingSongItem[];

const singTwists = JSON.parse(
  readFileSync(resolve(process.cwd(), "singTwists.json"), "utf8")
) as SingTwistItem[];

const impressions = JSON.parse(
  readFileSync(resolve(process.cwd(), "impressions.json"), "utf8")
) as ImpressionItem[];

const wildcards = JSON.parse(
  readFileSync(resolve(process.cwd(), "wildcards.json"), "utf8")
) as WildcardCardItem[];

describe("Spin & Know gameEngine", () => {
  it("validates required, max-20, unique, and max-12 player names", () => {
    expect(validatePlayerName("", []).ok).toBe(false);
    expect(validatePlayerName("   ", []).ok).toBe(false);
    expect(validatePlayerName("A".repeat(21), []).ok).toBe(false);
    expect(validatePlayerName("A".repeat(20), []).ok).toBe(true);
    expect(validatePlayerName("maya", [{ name: "Maya" }]).ok).toBe(false);

    const twelve = Array.from({ length: MAX_PLAYERS }, (_, i) => ({ name: `P${i}` }));
    expect(validatePlayerName("Thirteen", twelve).ok).toBe(false);
  });

  it("maps optional gender strictly to neutral prompt pronouns", () => {
    expect(getPronouns("Female")).toEqual({ subject: "she", object: "her", possessive: "her" });
    expect(getPronouns("Male")).toEqual({ subject: "he", object: "him", possessive: "his" });
    expect(getPronouns("Non-binary")).toEqual({ subject: "they", object: "them", possessive: "their" });
    expect(getPronouns("Prefer not to say")).toEqual({ subject: "they", object: "them", possessive: "their" });
  });

  it("assigns wheel slice colors without adjacent or seam collisions for 2..12 players", () => {
    for (let n = 2; n <= MAX_PLAYERS; n++) {
      const colors = assignSliceColors(n);
      expect(colors).toHaveLength(n);
      for (let i = 0; i < n; i++) {
        expect(colors[i]).not.toBe(colors[(i + 1) % n]);
      }
    }
  });

  it("builds Gold WILD, Obsidian DOOM, and Royal Sapphire JACKPOT slices for 2-12 players in standard & chaos modes without color collisions", () => {
    const emptyStats = {
      answered: 0,
      penaltiesTaken: 0,
      challengesCompleted: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      timesAsked: 0,
      timesKing: 0,
      timesCalled: 0,
      kingDaresCompleted: 0,
      carrotWins: 0,
      successfulBluffs: 0,
      successfulReads: 0,
      songsCompleted: 0,
      firstTakeSongs: 0,
      impressionsCompleted: 0,
      oneTakeImpressions: 0,
      wildcardsPlayed: 0,
      doomsSurvived: 0,
      jackpotsHit: 0,
      shieldsUsed: 0,
      deflectsUsed: 0,
      lovedVotes: 0,
      currentStreak: 0,
      bestStreak: 0
    };

    for (let n = 2; n <= MAX_PLAYERS; n++) {
      const roster: Player[] = Array.from({ length: n }, (_, i) => ({
        id: `p-${i}`,
        name: `Player ${i}`,
        gender: "Prefer not to say",
        playedThisRound: false,
        shields: 0,
        deflects: 0,
        stats: { ...emptyStats }
      }));

      const stdSlices = buildWheelSlices(roster, true, 1, "standard");
      const stdWilds = stdSlices.filter(s => s.kind === "wildcard");
      const stdPlayers = stdSlices.filter(s => s.kind === "player");

      expect(stdPlayers).toHaveLength(n);
      expect(stdWilds.length).toBeGreaterThanOrEqual(2);
      expect(stdWilds.length).toBeLessThanOrEqual(4);
      expect(stdWilds.some(s => s.wildcardSlot === "wild")).toBe(true);
      expect(stdWilds.some(s => s.wildcardSlot === "doom")).toBe(true);
      if (n >= 3) {
        expect(stdWilds.some(s => s.wildcardSlot === "jackpot")).toBe(true);
      }

      for (let i = 0; i < stdSlices.length; i++) {
        expect(stdSlices[i].colorKey).not.toBe(stdSlices[(i + 1) % stdSlices.length].colorKey);
      }

      const chaosSlices = buildWheelSlices(roster, true, 1, "chaos");
      const chaosWilds = chaosSlices.filter(s => s.kind === "wildcard");
      expect(chaosWilds.length).toBeGreaterThan(stdWilds.length);
      expect(chaosWilds.some(s => s.wildcardSlot === "wild")).toBe(true);
      expect(chaosWilds.some(s => s.wildcardSlot === "doom")).toBe(true);
      expect(chaosWilds.some(s => s.wildcardSlot === "jackpot")).toBe(true);
      for (let i = 0; i < chaosSlices.length; i++) {
        expect(chaosSlices[i].colorKey).not.toBe(chaosSlices[(i + 1) % chaosSlices.length].colorKey);
      }
    }
  });

  it("spins monotonically, draws all 250 Ice Breaker questions without repeat, then reshuffles", () => {
    let seq = 1;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: max => (seq++) % max
    });
    engine.setFunModes({ wildcards: false, challenges: false });

    expect(engine.canStart()).toBe(false);
    expect(engine.addPlayer("Maya", "Female").ok).toBe(true);
    expect(engine.canStart()).toBe(false);
    expect(engine.addPlayer("Leo", "Male").ok).toBe(true);
    expect(engine.canStart()).toBe(true);

    const spin = engine.spinWheel();
    expect(spin.ok).toBe(true);
    expect(spin.wheelRotation).toBeGreaterThan(360 * 6);
    expect(spin.question?.level).toBe(LEVELS[0]);

    const seen = new Set<string>([spin.question!.id]);
    let sawReshuffle = false;
    for (let i = 0; i < 250; i++) {
      const draw = engine.drawQuestion();
      if (i < 249) {
        expect(draw.reshuffled).toBe(false);
        expect(seen.has(draw.question!.id)).toBe(false);
        seen.add(draw.question!.id);
      } else {
        expect(draw.reshuffled).toBe(true);
        sawReshuffle = true;
      }
    }
    expect(seen.size).toBe(250);
    expect(sawReshuffle).toBe(true);
  });

  it("supports all 6 intensity levels (1,500 total, 250 each), persists Hot Seat & After Hours, and cycles all 6 on Wild Level Shift", () => {
    expect(LEVELS).toEqual([
      "Ice Breaker",
      "Getting Closer",
      "Deep Dive",
      "Fun & Silly",
      "Hot Seat",
      "After Hours"
    ]);
    expect(questions).toHaveLength(1500);

    const engine = createGameEngine({ questions, penalties, challenges, wildcards });
    const summary = engine.getLevelSummary();
    expect(summary).toHaveLength(6);
    for (const item of summary) {
      expect(item.total).toBe(250);
      expect(item.remaining).toBe(250);
    }

    expect(engine.setLevel("Hot Seat")).toBe(true);
    expect(engine.drawQuestion().question?.level).toBe("Hot Seat");
    expect(engine.setLevel("After Hours")).toBe(true);
    expect(engine.drawQuestion().question?.level).toBe("After Hours");

    const saved = engine.exportPrefs();
    expect(saved.selectedLevel).toBe("After Hours");
    const restored = createGameEngine({ questions, penalties, challenges, wildcards });
    restored.hydratePrefs(saved);
    expect(restored.getSnapshot().selectedLevel).toBe("After Hours");

    // Wild Level Shift cycles all 6 levels seamlessly (Fun & Silly -> Hot Seat -> After Hours -> Ice Breaker)
    const swapCard = wildcards.find(c => c.mechanic === "swap-level")!;
    const shiftEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [swapCard],
      randomInt: max => (max === 6 ? 1 : max === 8 ? 1 : 0)
    });
    shiftEngine.addPlayer("Maya", "Female");
    shiftEngine.addPlayer("Leo", "Male");
    shiftEngine.addPlayer("Sam", "Non-binary");
    shiftEngine.setLevel("Fun & Silly");

    for (const expectedNext of ["Hot Seat", "After Hours", "Ice Breaker"] as const) {
      shiftEngine.spinWheel();
      shiftEngine.flipWildcardCard();
      shiftEngine.resolveWildcardCard();
      expect(shiftEngine.getSnapshot().selectedLevel).toBe(expectedNext);
      shiftEngine.completeTurn("answered");
    }
  });

  it("runs full 64-card Casino Wildcards, Sapphire Jackpot & Cards of Doom lifecycle (+4, Reverse, Shield block, Double Doom, Doom Roulette, Badges & Chaos prefs)", () => {
    expect(wildcards.length).toBe(64);
    expect(wildcards.filter(c => c.tier === "vip")).toHaveLength(12);
    expect(wildcards.filter(c => c.tier === "action")).toHaveLength(12);
    expect(wildcards.filter(c => c.tier === "curse")).toHaveLength(12);
    expect(wildcards.filter(c => c.tier === "doom")).toHaveLength(12);
    expect(wildcards.filter(c => c.tier === "jackpot")).toHaveLength(16);

    // Build focused custom deck to deterministically exercise key mechanics end-to-end
    const shieldCard = wildcards.find(c => c.mechanic === "grant-shield")!;
    const drawFourCard = wildcards.find(c => c.mechanic === "draw-four")!;
    const reverseCard = wildcards.find(c => c.mechanic === "reverse-neighbor")!;
    const curseCard = wildcards.find(c => c.mechanic === "curse-question" && c.forceTimerSeconds === 15)!;
    const doomPenaltyCard = wildcards.find(c => c.mechanic === "doom-penalty")!;
    const doomDoubleCard = wildcards.find(c => c.mechanic === "doom-double")!;
    const doomRouletteCard = wildcards.find(c => c.mechanic === "doom-roulette")!;

    // 1) Grant Golden Shield -> then block a Card of Doom!
    const shieldEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [shieldCard, doomPenaltyCard],
      randomInt: max => (max === 6 ? 1 : max === 8 ? 1 : 0) // 3 players standard -> 6 slices: index 1 is WILD, index 3 is DOOM, index 5 is JACKPOT
    });
    shieldEngine.addPlayer("Maya", "Female");
    shieldEngine.addPlayer("Leo", "Male");
    shieldEngine.addPlayer("Sam", "Non-binary");

    // Land on WILD (index 1) -> sealed card
    const sp1 = shieldEngine.spinWheel();
    expect(sp1.ok).toBe(true);
    expect(sp1.wildcardSlot).toBe("wild");
    expect(shieldEngine.getSnapshot().wildcardState?.phase).toBe("sealed");
    expect(shieldEngine.spinWheel().ok).toBe(false); // locked while sealed

    const flip1 = shieldEngine.flipWildcardCard();
    expect(flip1.ok).toBe(true);
    expect(flip1.card?.mechanic).toBe("grant-shield");
    expect(flip1.canUseShield).toBe(false);

    const res1 = shieldEngine.resolveWildcardCard();
    expect(res1.ok).toBe(true);
    expect(res1.action).toBe("completed");
    const mayaAfterShield = shieldEngine.getSnapshot().players.find(p => p.name === "Maya")!;
    expect(mayaAfterShield.shields).toBe(1);
    expect(mayaAfterShield.stats.wildcardsPlayed).toBe(1);

    // 2) Exercise UNO +4 Hot Seat, UNO Reverse, Curse, Double Doom (2 penalties & 2 Deep Dive escape), and Doom Roulette
    let forcedSlice = 1;
    const chaosEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [drawFourCard, reverseCard, curseCard, doomDoubleCard, doomRouletteCard, doomPenaltyCard],
      randomInt: max => (max === 6 ? forcedSlice : max === 8 ? 1 : 0)
    });
    chaosEngine.setFunModes({ wildcardIntensity: "chaos", badges: true });
    expect(chaosEngine.getSnapshot().funModes.wildcardIntensity).toBe("chaos");

    // Check prefs persistence for wildcardIntensity
    const exported = chaosEngine.exportPrefs();
    expect(exported.funModes?.wildcardIntensity).toBe("chaos");
    const rehydrated = createGameEngine({ questions, penalties, challenges, wildcards });
    rehydrated.hydratePrefs(exported);
    expect(rehydrated.getSnapshot().funModes.wildcardIntensity).toBe("chaos");

    // Switch back to standard (5 slices for 3 players: [P0, WILD(1), P1, DOOM(3), P2])
    chaosEngine.setFunModes({ wildcardIntensity: "standard" });
    chaosEngine.addPlayer("Maya", "Female");
    chaosEngine.addPlayer("Leo", "Male");
    chaosEngine.addPlayer("Sam", "Non-binary");

    // Test +4 Hot Seat (popped from shuffled wildOnlyPool)
    const fourEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [drawFourCard, doomDoubleCard],
      randomInt: max => (max === 6 ? 1 : max === 8 ? 1 : 0)
    });
    fourEngine.addPlayer("Maya", "Female");
    fourEngine.addPlayer("Leo", "Male");
    fourEngine.addPlayer("Sam", "Non-binary");
    fourEngine.spinWheel();
    fourEngine.flipWildcardCard();
    const res4 = fourEngine.resolveWildcardCard();
    expect(res4.action).toBe("question");
    expect(fourEngine.getSnapshot().questionTotal).toBe(4);
    expect(fourEngine.getSnapshot().doubleRemaining).toBe(3);
    fourEngine.advanceDoubleQuestion();
    fourEngine.advanceDoubleQuestion();
    fourEngine.advanceDoubleQuestion();
    expect(fourEngine.getSnapshot().doubleRemaining).toBe(0);
    fourEngine.completeTurn("answered");

    // Now test DOOM slice (index 3) -> Double Doom 2-forfeit path!
    const doomEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [shieldCard, doomDoubleCard],
      randomInt: max => (max === 6 ? 3 : 0) // index 3 is DOOM slice!
    });
    doomEngine.addPlayer("Maya", "Female");
    doomEngine.addPlayer("Leo", "Male");
    doomEngine.addPlayer("Sam", "Non-binary");

    const spDoom = doomEngine.spinWheel();
    expect(spDoom.wildcardSlot).toBe("doom");
    expect(doomEngine.getSnapshot().wildcardState?.card.mechanic).toBe("doom-double");
    doomEngine.flipWildcardCard();
    const resDoublePen = doomEngine.resolveWildcardCard("penalty");
    expect(resDoublePen.action).toBe("penalty");
    expect(doomEngine.getSnapshot().penaltyTotal).toBe(2);
    expect(doomEngine.getSnapshot().penaltiesRemaining).toBe(1);
    const secondPen = doomEngine.advanceMultiPenalty();
    expect(secondPen.hasMore).toBe(true);
    expect(doomEngine.getSnapshot().penaltiesRemaining).toBe(0);
    expect(doomEngine.advanceMultiPenalty().hasMore).toBe(false);
    const doneDoom = doomEngine.completeTurn("penalty");
    expect(doneDoom.turnStats.doomsTriggered).toBe(1);
    const survivor = doomEngine.getSnapshot().players.find(p => p.stats.doomsSurvived > 0);
    expect(survivor).toBeDefined();

    // Test Double Doom -> 2 Deep Dive questions escape path!
    doomEngine.spinWheel();
    doomEngine.flipWildcardCard();
    const resEscape = doomEngine.resolveWildcardCard("questions");
    expect(resEscape.action).toBe("question");
    expect(doomEngine.getSnapshot().selectedLevel).toBe("Deep Dive");
    expect(doomEngine.getSnapshot().questionTotal).toBe(2);
    expect(doomEngine.getSnapshot().doubleRemaining).toBe(1);
    doomEngine.advanceDoubleQuestion();
    doomEngine.completeTurn("answered");

    // Test High Roller & Doom Survivor badges at Round Complete!
    let targetSlotKind: "wild" | "doom" = "wild";
    let blockEngineRef: ReturnType<typeof createGameEngine> | null = null;
    const blockEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [shieldCard, doomPenaltyCard],
      randomInt: max => {
        if (max === 6 && blockEngineRef) {
          const idx = blockEngineRef
            .getSnapshot()
            .wheelSlices.findIndex(s => s.wildcardSlot === targetSlotKind);
          if (idx >= 0) return idx;
        }
        return max === 8 ? 1 : 0;
      }
    });
    blockEngineRef = blockEngine;
    blockEngine.addPlayer("Maya", "Female");
    blockEngine.addPlayer("Leo", "Male");
    blockEngine.addPlayer("Sam", "Non-binary");

    // Turn 1: Maya lands WILD -> gets Golden Shield + completes turn
    targetSlotKind = "wild";
    blockEngine.spinWheel();
    blockEngine.flipWildcardCard();
    blockEngine.resolveWildcardCard();
    expect(blockEngine.getSnapshot().players[0].shields).toBe(1);
    expect(blockEngine.getSnapshot().playedCount).toBe(1);

    // Turn 2: Leo lands DOOM -> completes penalty
    targetSlotKind = "doom";
    blockEngine.spinWheel();
    blockEngine.flipWildcardCard();
    blockEngine.resolveWildcardCard();
    blockEngine.completeTurn("penalty");
    expect(blockEngine.getSnapshot().playedCount).toBe(2);

    // Turn 3: Sam lands DOOM -> completes penalty -> Round Complete with High Roller & Doom Survivor!
    blockEngine.spinWheel();
    blockEngine.flipWildcardCard();
    blockEngine.resolveWildcardCard();
    const roundEnd = blockEngine.completeTurn("penalty");
    expect(roundEnd.roundComplete).toBe(true);
    expect(roundEnd.badges.some(b => b.id === "high-roller")).toBe(true);
    expect(roundEnd.badges.some(b => b.id === "doom-survivor")).toBe(true);

    // Verify UNO Reverse bounces holder to neighbor!
    const revEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [reverseCard, doomPenaltyCard],
      randomInt: max => (max === 4 ? 1 : max === 8 ? 1 : 0) // 2 players standard -> 4 slices, index 1 is WILD
    });
    revEngine.addPlayer("Maya", "Female");
    revEngine.addPlayer("Leo", "Male");
    revEngine.spinWheel(); // Maya (idx 0) lands WILD
    revEngine.flipWildcardCard();
    const revRes = revEngine.resolveWildcardCard();
    expect(revRes.action).toBe("question");
    expect(revRes.target?.name).toBe("Leo"); // bounced to neighbor!

    // Penalties Off safeguard check + victim pick on Doom Roulette!
    const rouletteEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [reverseCard, doomRouletteCard],
      randomInt: max => (max === 6 ? 3 : 0)
    });
    rouletteEngine.addPlayer("Maya", "Female");
    rouletteEngine.addPlayer("Leo", "Male");
    rouletteEngine.addPlayer("Sam", "Non-binary");
    rouletteEngine.setPenaltiesEnabled(false); // Penalties Off safeguard!
    rouletteEngine.spinWheel();
    rouletteEngine.flipWildcardCard();
    expect(rouletteEngine.resolveWildcardCard().action).toBe("victim-pick");
    const samId = rouletteEngine.getSnapshot().players[2].id;
    const victimRes = rouletteEngine.assignWildcardVictim(samId);
    expect(victimRes.ok).toBe(true);
    expect(victimRes.action).toBe("question"); // Penalties Off -> safe Deep Dive question!
    expect(rouletteEngine.getSnapshot().selectedLevel).toBe("Deep Dive");
    expect(rouletteEngine.getSnapshot().activePlayer?.id).toBe(samId);
    rouletteEngine.completeTurn("answered");

    // Shield deflection directly on a Card of Doom + Shield Master badge!
    let ambushCall = 0;
    let pickLeoNext = false;
    const shieldBlockFlow = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [shieldCard, doomPenaltyCard],
      randomInt: max => {
        if (max === 4) return 1; // WILD slice in 2-player standard (4 slices)
        if (max === 2) return pickLeoNext ? 1 : 0;
        if (max === 8) return ambushCall++ === 0 ? 1 : 0; // 1st WILD = shield, 2nd WILD = Doom ambush!
        return 0;
      }
    });
    shieldBlockFlow.addPlayer("Maya", "Female");
    shieldBlockFlow.addPlayer("Leo", "Male");
    ambushCall = 0; // reset after initial deck shuffles
    shieldBlockFlow.spinWheel(); // Maya -> shield
    shieldBlockFlow.flipWildcardCard();
    shieldBlockFlow.resolveWildcardCard();
    expect(shieldBlockFlow.getSnapshot().players[0].shields).toBe(1);
    // Leo takes regular turn so both have played
    shieldBlockFlow.setFunModes({ wildcards: false, challenges: false });
    pickLeoNext = true;
    shieldBlockFlow.spinWheel();
    shieldBlockFlow.completeTurn("answered");
    pickLeoNext = false;
    // Now both played -> next spin picks index 0 (Maya) for Doom ambush!
    shieldBlockFlow.setFunModes({ wildcards: true });
    shieldBlockFlow.spinWheel();
    const doomFlip = shieldBlockFlow.flipWildcardCard();
    expect(doomFlip.card?.tier).toBe("doom");
    expect(doomFlip.canUseShield).toBe(true);
    const blocked = shieldBlockFlow.useShieldOnWildcard();
    expect(blocked.ok).toBe(true);
    expect(blocked.blockedPlayer?.shields).toBe(0);
    expect(blocked.blockedPlayer?.stats.shieldsUsed).toBe(1);
    expect(blocked.blockedPlayer?.stats.doomsSurvived).toBe(1);
    expect(blocked.turnResult?.badges.some(b => b.id === "shield-master")).toBe(true);
  });

  it("draws a bonus challenge card (1-in-8) and allows switching to a regular question", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: () => 0
    });
    engine.setFunModes({ wildcards: false, challenges: true });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");

    const spin = engine.spinWheel();
    expect(spin.challenge).not.toBeNull();
    expect(spin.question).toBeNull();

    const switched = engine.switchChallengeToQuestion();
    expect(switched.question).not.toBeNull();
    expect(engine.getSnapshot().currentChallenge).toBeNull();
  });

  it("supports physical-to-spoken penalty swap and disabling penalties", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: () => 0
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");

    const pen = engine.drawPenalty();
    expect(pen.penalty).not.toBeNull();
    if (pen.penalty!.type === "physical") {
      expect(pen.canSwap).toBe(true);
      const swapped = engine.swapToSpokenPenalty();
      expect(swapped.penalty?.type).toBe("spoken");
      expect(swapped.canSwap).toBe(false);
    }

    engine.setPenaltiesEnabled(false);
    expect(engine.drawPenalty().penalty).toBeNull();
  });

  it("routes 188 tiered penalties by context (Mild/Bold vs Doom-Grade), preserves tier on spoken swap, and persists Forfeit Spice", () => {
    expect(penalties.length).toBe(188);
    expect(penalties.filter(p => p.type === "physical").length).toBe(76);
    expect(penalties.filter(p => p.type === "spoken").length).toBe(112);
    expect(penalties.filter(p => p.remoteFriendly).length).toBe(112);
    expect(penalties.filter(p => p.tier === "mild").length).toBe(64);
    expect(penalties.filter(p => p.tier === "bold").length).toBe(64);
    expect(penalties.filter(p => p.tier === "doom").length).toBe(60);

    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards,
      randomInt: max => max - 1
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");

    // Default "all" spice + "in-person" setting: regular skips draw mild or bold, never doom
    expect(engine.getSnapshot().penaltySpice).toBe("all");
    expect(engine.getSnapshot().playSetting).toBe("in-person");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(188);
    const seenRegular = new Set<string>();
    for (let i = 0; i < 16; i++) {
      const res = engine.drawPenalty();
      expect(res.penalty).not.toBeNull();
      expect(["mild", "bold"]).toContain(res.penalty!.tier);
      seenRegular.add(res.penalty!.id);
    }
    expect(seenRegular.size).toBe(16);

    // Doom-preferred draw pulls strictly doom-grade penalties, and swapToSpoken stays doom-grade!
    const doomDraw = engine.drawPenalty({ preferDoom: true });
    expect(doomDraw.penalty?.tier).toBe("doom");
    const swappedDoom = engine.swapToSpokenPenalty();
    expect(swappedDoom.penalty?.type).toBe("spoken");
    expect(swappedDoom.penalty?.tier).toBe("doom");

    // "mild" spice locks even Doom cards to mild forfeits
    engine.setPenaltySpice("mild");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(64);
    const mildEvenOnDoom = engine.drawPenalty({ preferDoom: true });
    expect(mildEvenOnDoom.penalty?.tier).toBe("mild");

    // "bold-doom" spice draws bold or doom on regular skips and doom on Doom cards
    engine.setPenaltySpice("bold-doom");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(124);
    for (let i = 0; i < 12; i++) {
      const res = engine.drawPenalty();
      expect(["bold", "doom"]).toContain(res.penalty!.tier);
    }
    expect(engine.drawPenalty({ preferDoom: true }).penalty?.tier).toBe("doom");

    // Preference persistence roundtrip
    const saved = engine.exportPrefs();
    expect(saved.penaltySpice).toBe("bold-doom");
    const rehydrated = createGameEngine({ questions, penalties, challenges, wildcards });
    rehydrated.hydratePrefs(saved);
    expect(rehydrated.getSnapshot().penaltySpice).toBe("bold-doom");
    expect(rehydrated.getSnapshot().activePenaltyPoolCount).toBe(124);

    // Real Card of Doom flow (Double Doom) automatically pulls doom-grade on BOTH 1st & 2nd forfeits under "all"
    const doomDoubleCard = wildcards.find(c => c.mechanic === "doom-double")!;
    const doomEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [doomDoubleCard],
      randomInt: max => (max > 3 ? 3 : 0)
    });
    doomEngine.setFunModes({ wildcards: true, wildcardIntensity: "chaos", challenges: false });
    doomEngine.addPlayer("Maya", "Female");
    doomEngine.addPlayer("Leo", "Male");
    doomEngine.addPlayer("Sam", "Non-binary");
    doomEngine.addPlayer("Ria", "Female");
    const doomSliceIdx = doomEngine.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "doom");
    expect(doomSliceIdx).toBeGreaterThanOrEqual(0);

    const exactDoomEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [doomDoubleCard],
      randomInt: max => (doomSliceIdx < max ? doomSliceIdx : 0)
    });
    exactDoomEngine.setFunModes({ wildcards: true, wildcardIntensity: "chaos", challenges: false });
    exactDoomEngine.addPlayer("Maya", "Female");
    exactDoomEngine.addPlayer("Leo", "Male");
    exactDoomEngine.addPlayer("Sam", "Non-binary");
    exactDoomEngine.addPlayer("Ria", "Female");
    exactDoomEngine.spinWheel();
    exactDoomEngine.flipWildcardCard();
    const firstDoom = exactDoomEngine.resolveWildcardCard("penalty");
    expect(firstDoom.penaltyDraw?.penalty?.tier).toBe("doom");
    const secondDoom = exactDoomEngine.advanceMultiPenalty();
    expect(secondDoom.hasMore).toBe(true);
    expect(secondDoom.penaltyDraw?.penalty?.tier).toBe("doom");
  });

  it("filters penalties, wildcards, and challenges cleanly in Remote Call mode and persists playSetting", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards,
      randomInt: max => max - 1
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");

    engine.setPlaySetting("remote");
    expect(engine.getSnapshot().playSetting).toBe("remote");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(112);

    // Every regular draw in Remote Call mode is remoteFriendly: true and Mild/Bold
    for (let i = 0; i < 30; i++) {
      const res = engine.drawPenalty();
      expect(res.penalty).not.toBeNull();
      expect(res.penalty!.remoteFriendly).toBe(true);
      expect(res.penalty!.type).toBe("spoken");
      expect(["mild", "bold"]).toContain(res.penalty!.tier);
    }

    // Every Doom draw in Remote Call mode is remoteFriendly: true and Doom-Grade
    for (let i = 0; i < 20; i++) {
      const res = engine.drawPenalty({ preferDoom: true });
      expect(res.penalty).not.toBeNull();
      expect(res.penalty!.remoteFriendly).toBe(true);
      expect(res.penalty!.type).toBe("spoken");
      expect(res.penalty!.tier).toBe("doom");
    }

    // Spice pool counts adapt in Remote Call mode (38 mild / 74 bold-doom)
    engine.setPenaltySpice("mild");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(38);
    engine.setPenaltySpice("bold-doom");
    expect(engine.getSnapshot().activePenaltyPoolCount).toBe(74);

    // Challenges skip remoteFriendly: false items (ch-004, ch-007, ch-015, ch-019)
    for (let i = 0; i < 25; i++) {
      const ch = engine.drawChallenge();
      expect(ch).not.toBeNull();
      expect(ch!.remoteFriendly).not.toBe(false);
    }

    // Wildcards skip remoteFriendly: false items (wc-029, wc-032)
    const remoteWcEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: wildcards.filter(w => w.tier === "curse"),
      randomInt: () => 0
    });
    remoteWcEngine.setPlaySetting("remote");
    remoteWcEngine.setFunModes({ wildcards: true, wildcardIntensity: "chaos", challenges: false });
    remoteWcEngine.addPlayer("Maya", "Female");
    remoteWcEngine.addPlayer("Leo", "Male");
    remoteWcEngine.addPlayer("Sam", "Non-binary");
    remoteWcEngine.addPlayer("Ria", "Female");
    const wildSliceIdx = remoteWcEngine.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "wild");
    const curseCheckEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: wildcards.filter(w => w.tier === "curse"),
      randomInt: max => (wildSliceIdx < max ? wildSliceIdx : 0)
    });
    curseCheckEngine.setPlaySetting("remote");
    curseCheckEngine.setFunModes({ wildcards: true, wildcardIntensity: "chaos", challenges: false });
    curseCheckEngine.addPlayer("Maya", "Female");
    curseCheckEngine.addPlayer("Leo", "Male");
    curseCheckEngine.addPlayer("Sam", "Non-binary");
    curseCheckEngine.addPlayer("Ria", "Female");
    for (let i = 0; i < 12; i++) {
      curseCheckEngine.spinWheel();
      const wc = curseCheckEngine.getSnapshot().wildcardState?.card;
      expect(wc).toBeDefined();
      expect(wc!.remoteFriendly).not.toBe(false);
      curseCheckEngine.flipWildcardCard();
      curseCheckEngine.resolveWildcardCard();
      curseCheckEngine.completeTurn("answered");
    }

    // Preference persistence roundtrip
    const saved = engine.exportPrefs();
    expect(saved.playSetting).toBe("remote");
    const rehydrated = createGameEngine({ questions, penalties, challenges, wildcards });
    rehydrated.hydratePrefs(saved);
    expect(rehydrated.getSnapshot().playSetting).toBe("remote");
    expect(rehydrated.getSnapshot().activePenaltyPoolCount).toBe(74);
  });

  it("exercises all 5 Royal Sapphire JACKPOT mechanics, Jackpot Winner badge, and cross-round Shield + Power Deflect carryover", () => {
    const doubleShieldCard = wildcards.find(c => c.mechanic === "jackpot-double-shield")!;
    const stealShieldCard = wildcards.find(c => c.mechanic === "jackpot-steal-shield")!;
    const crownStreakCard = wildcards.find(c => c.mechanic === "jackpot-crown-streak")!;
    const tributeCard = wildcards.find(c => c.mechanic === "jackpot-tribute")!;
    const shieldBoostCard = wildcards.find(c => c.mechanic === "jackpot-shield-boost")!;

    // 1) jackpot-double-shield (+2 Golden Shields) + jackpot-steal-shield (steal 1 from Maya -> Leo) + jackpot-crown-streak (+2 streak, +1 Power Deflect) + Jackpot Winner badge + Round 2 carryover!
    let jackRef: ReturnType<typeof createGameEngine> | null = null;
    const jackEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [crownStreakCard, stealShieldCard, doubleShieldCard], // popped in reverse order when randomInt=0
      randomInt: max => {
        if (max === 6 && jackRef) {
          const idx = jackRef.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "jackpot");
          if (idx >= 0) return idx;
        }
        return 0;
      }
    });
    jackRef = jackEngine;
    jackEngine.addPlayer("Maya", "Female");
    jackEngine.addPlayer("Leo", "Male");
    jackEngine.addPlayer("Sam", "Non-binary");

    // Turn 1: Maya lands JACKPOT -> steals/double/crown (verify by card mechanic dynamically)
    const s1 = jackEngine.spinWheel();
    expect(s1.ok).toBe(true);
    expect(s1.wildcardSlot).toBe("jackpot");
    expect(s1.wildcardCard?.tier).toBe("jackpot");
    jackEngine.flipWildcardCard();
    const m1 = jackEngine.getSnapshot().wildcardState!.card.mechanic;
    const r1 = jackEngine.resolveWildcardCard();
    expect(r1.ok).toBe(true);
    if (m1 === "jackpot-steal-shield") {
      // No rival had a shield yet -> House Shield fallback grants +1 Shield!
      expect(r1.action).toBe("completed");
      expect(jackEngine.getSnapshot().players[0].shields).toBe(1);
    }

    // Turn 2 & Turn 3: Complete the rest of Round 1 across Leo & Sam
    for (let turn = 0; turn < 2; turn++) {
      const sp = jackEngine.spinWheel();
      expect(sp.wildcardSlot).toBe("jackpot");
      jackEngine.flipWildcardCard();
      const res = jackEngine.resolveWildcardCard();
      if (res.action === "victim-pick") {
        // Steal from Maya who holds a Shield!
        const shielded = jackEngine.getSnapshot().players.find(p => p.shields > 0)!;
        const stealRes = jackEngine.assignWildcardVictim(shielded.id);
        expect(stealRes.ok).toBe(true);
        expect(stealRes.action).toBe("completed");
      }
    }

    const endR1Snap = jackEngine.getSnapshot();
    expect(endR1Snap.playedCount).toBe(3);
    expect(endR1Snap.turnStats.jackpotsTriggered).toBe(3);
    const badges = computeRoundBadges(endR1Snap.players, "question-deck");
    expect(badges.some(b => b.id === "jackpot-winner")).toBe(true);

    // Record total carried shields & deflects before startNextRound()
    const totalShieldsR1 = endR1Snap.players.reduce((sum, p) => sum + p.shields, 0);
    const totalDeflectsR1 = endR1Snap.players.reduce((sum, p) => sum + p.deflects, 0);
    expect(totalShieldsR1).toBeGreaterThanOrEqual(2);
    expect(totalDeflectsR1).toBe(1);

    // Cross-round carryover check: startNextRound() MUST preserve shields and deflects!
    expect(jackEngine.startNextRound()).toBe(2);
    const r2Snap = jackEngine.getSnapshot();
    expect(r2Snap.playedCount).toBe(0);
    expect(r2Snap.players.reduce((sum, p) => sum + p.shields, 0)).toBe(totalShieldsR1);
    expect(r2Snap.players.reduce((sum, p) => sum + p.deflects, 0)).toBe(totalDeflectsR1);

    // Persistence across browser reloads (exportPrefs -> hydratePrefs) preserves shields and deflects!
    const savedPrefs = jackEngine.exportPrefs();
    const hydrated = createGameEngine({ questions, penalties, challenges, wildcards });
    hydrated.hydratePrefs(savedPrefs);
    expect(hydrated.getSnapshot().players.reduce((sum, p) => sum + p.shields, 0)).toBe(totalShieldsR1);
    expect(hydrated.getSnapshot().players.reduce((sum, p) => sum + p.deflects, 0)).toBe(totalDeflectsR1);

    // 2) Test jackpot-shield-boost (+1 Shield + +1 Power Deflect) and spending Power Deflect in Round 2!
    let boostRef: ReturnType<typeof createGameEngine> | null = null;
    let forcePlayerTurn = false;
    const boostEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [shieldBoostCard],
      randomInt: max => {
        if (forcePlayerTurn) return 0; // P0 Maya
        if (max === 6 && boostRef) {
          const idx = boostRef.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "jackpot");
          if (idx >= 0) return idx;
        }
        return 0;
      }
    });
    boostRef = boostEngine;
    boostEngine.setFunModes({ challenges: false });
    boostEngine.addPlayer("Maya", "Female");
    boostEngine.addPlayer("Leo", "Male");
    boostEngine.addPlayer("Sam", "Non-binary");

    boostEngine.spinWheel();
    boostEngine.flipWildcardCard();
    boostEngine.resolveWildcardCard();
    expect(boostEngine.getSnapshot().players[0].shields).toBe(1);
    expect(boostEngine.getSnapshot().players[0].deflects).toBe(1);

    // Advance straight into Round 2 -> Maya keeps both Shield & Deflect -> spends Deflect to bounce question onto Leo!
    boostEngine.startNextRound();
    expect(boostEngine.getSnapshot().players[0].shields).toBe(1);
    expect(boostEngine.getSnapshot().players[0].deflects).toBe(1);

    forcePlayerTurn = true;
    const r2Spin = boostEngine.spinWheel();
    expect(r2Spin.winner?.name).toBe("Maya");
    const leoId = boostEngine.getSnapshot().players[1].id;
    const deflectRes = boostEngine.usePowerDeflect(leoId);
    expect(deflectRes.ok).toBe(true);
    expect(boostEngine.getSnapshot().players[0].deflects).toBe(0);
    expect(boostEngine.getSnapshot().players[0].playedThisRound).toBe(true);
    expect(boostEngine.getSnapshot().activePlayer?.id).toBe(leoId);
    boostEngine.completeTurn("answered");

    // 3) Test jackpot-tribute (+1 Shield for holder + forces chosen rival into Hot Seat!)
    let tribRef: ReturnType<typeof createGameEngine> | null = null;
    const tribEngine = createGameEngine({
      questions,
      penalties,
      challenges,
      wildcards: [tributeCard],
      randomInt: max => {
        if (max === 6 && tribRef) {
          const idx = tribRef.getSnapshot().wheelSlices.findIndex(s => s.wildcardSlot === "jackpot");
          if (idx >= 0) return idx;
        }
        return 0;
      }
    });
    tribRef = tribEngine;
    tribEngine.addPlayer("Maya", "Female");
    tribEngine.addPlayer("Leo", "Male");
    tribEngine.addPlayer("Sam", "Non-binary");

    tribEngine.spinWheel();
    tribEngine.flipWildcardCard();
    const tribPick = tribEngine.resolveWildcardCard();
    expect(tribPick.action).toBe("victim-pick");
    expect(tribEngine.getSnapshot().players[0].shields).toBe(1);
    const samId = tribEngine.getSnapshot().players[2].id;
    const tribAssign = tribEngine.assignWildcardVictim(samId);
    expect(tribAssign.ok).toBe(true);
    expect(tribAssign.action).toBe("question");
    expect(tribEngine.getSnapshot().selectedLevel).toBe("Hot Seat");
    expect(tribEngine.getSnapshot().currentQuestion?.level).toBe("Hot Seat");
    expect(tribEngine.getSnapshot().activePlayer?.id).toBe(samId);
  });

  it("tallies group votes and computes end-of-round badges strictly from real counts", () => {
    let idx = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: max => (idx++) % max
    });
    engine.setFunModes({ wildcards: false, challenges: false, badges: true });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");

    // Empty stats return zero badges (never fabricated)
    expect(computeRoundBadges(engine.getSnapshot().players)).toEqual([]);

    const seenPlayers = new Set<string>();
    let lastResult = null;
    for (let guard = 0; guard < 12; guard++) {
      const sp = engine.spinWheel();
      if (sp.winner) seenPlayers.add(sp.winner.name);
      engine.beginGroupVote();
      engine.recordTurnVote({ loved: 2, interesting: 1, wantMore: 0 });
      const res = engine.completeTurn("answered");
      lastResult = res;
      if (seenPlayers.size === 2 && res.roundComplete) break;
    }

    expect(lastResult?.roundComplete).toBe(true);
    expect(lastResult?.badges.length).toBeGreaterThanOrEqual(2);
    expect(lastResult?.badges.some(b => b.id === "most-open")).toBe(true);
    expect(lastResult?.badges.some(b => b.id === "crowd-favorite")).toBe(true);

    expect(engine.startNextRound()).toBe(2);
    expect(engine.getSnapshot().playedCount).toBe(0);
    expect(computeRoundBadges(engine.getSnapshot().players)).toEqual([]);
  });

  it("pairs distinct Asker and Answerer via counter-rotating twin rings in Truth or Dare without drawing questions", () => {
    let tick = 0;
    for (let n = 2; n <= MAX_PLAYERS; n++) {
      const engine = createGameEngine({
        questions,
        penalties,
        challenges,
        randomInt: max => (tick++ * 3 + 1) % max
      });
      engine.setFunModes({ wildcards: true, challenges: true });
      for (let p = 0; p < n; p++) {
        engine.addPlayer(`Player${p}`, "Prefer not to say");
      }
      expect(engine.setGameMode("truth-or-dare")).toBe(true);

      const snap = engine.getSnapshot();
      expect(snap.wheelSlices.every(s => s.kind === "player")).toBe(true);
      expect(snap.askerSlices).toHaveLength(n);
      expect(snap.askerSlices.every(s => s.kind === "player")).toBe(true);

      let prevOuter = snap.wheelRotation;
      let prevInner = snap.innerWheelRotation;

      for (let s = 0; s < 5; s++) {
        const spin = engine.spinWheel();
        expect(spin.ok).toBe(true);
        expect(spin.question).toBeNull();
        expect(spin.challenge).toBeNull();
        expect(spin.asker).not.toBeNull();
        expect(spin.winner).not.toBeNull();
        expect(spin.asker!.id).not.toBe(spin.winner!.id);
        expect(spin.wheelRotation!).toBeGreaterThan(prevOuter + 360 * 5);
        expect(spin.innerWheelRotation!).toBeLessThan(prevInner - 360 * 4);

        prevOuter = spin.wheelRotation!;
        prevInner = spin.innerWheelRotation!;
      }
    }
  });

  it("completes Truth, Dare, and Refuse Forfeit turns with Truth or Dare round badges and persisted gameMode", () => {
    let idx = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: max => (idx++) % max
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.setGameMode("truth-or-dare");

    // Spin 1 -> Truth completed
    const sp1 = engine.spinWheel();
    expect(sp1.ok).toBe(true);
    const firstAnswererId = sp1.winner!.id;
    expect(engine.chooseTruthOrDare("truth")).toBe(true);
    expect(engine.getSnapshot().truthOrDareChoice).toBe("truth");
    engine.beginGroupVote();
    engine.recordTurnVote({ loved: 3, interesting: 0, wantMore: 0 });
    const res1 = engine.completeTurn("truth-completed");
    expect(res1.turnStats.truthsCompleted).toBe(1);

    // Force remaining unplayed player so Round 1 finishes cleanly with a Dare
    for (let guard = 0; guard < 8; guard++) {
      const sp = engine.spinWheel();
      if (sp.winner!.id !== firstAnswererId) {
        expect(engine.chooseTruthOrDare("dare")).toBe(true);
        const res = engine.completeTurn("dare-completed");
        expect(res.roundComplete).toBe(true);
        expect(res.turnStats.truthsCompleted).toBe(1);
        expect(res.turnStats.daresCompleted).toBe(1);
        expect(res.badges.some(b => b.id === "daredevil")).toBe(true);
        expect(res.badges.some(b => b.id === "truth-seeker")).toBe(true);
        expect(res.badges.some(b => b.id === "crowd-favorite")).toBe(true);
        break;
      }
      engine.chooseTruthOrDare("dare");
      engine.completeTurn("dare-completed");
    }

    // Refuse forfeit path
    engine.startNextRound();
    engine.spinWheel();
    engine.chooseTruthOrDare("dare");
    const pen = engine.drawPenalty();
    expect(pen.penalty).not.toBeNull();
    const resForfeit = engine.completeTurn("penalty");
    expect(resForfeit.turnStats.penaltiesTaken).toBe(1);
    expect(resForfeit.turnStats.skipped).toBe(1);

    // Preferences round-trip persists gameMode
    const prefs = engine.exportPrefs();
    expect(prefs.gameMode).toBe("truth-or-dare");
    const restored = createGameEngine({ questions, penalties, challenges, kingDares });
    restored.hydratePrefs(prefs);
    expect(restored.getSnapshot().gameMode).toBe("truth-or-dare");
  });

  it("runs The King's Game end-to-end: 3+ min, pass-and-peek privacy, secret numbers wheel, dare sparks, refuse forfeit, and fair crown cycle", () => {
    let seq = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      randomInt: max => (seq++) % max
    });

    engine.setGameMode("kings-game");
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    expect(engine.canStart()).toBe(false);
    expect(engine.getSnapshot().minPlayersRequired).toBe(3);

    engine.addPlayer("Sam", "Non-binary");
    engine.addPlayer("Riley", "Prefer not to say");
    expect(engine.canStart()).toBe(true);

    // Wheel slices show only secret numbers (#1..#3), never player names
    const initialSnap = engine.getSnapshot();
    expect(initialSnap.wheelSlices.map(s => s.label)).toEqual(["#1", "#2", "#3"]);
    expect(initialSnap.kingsState?.phase).toBe("draw");

    const crownedIds = new Set<string>();

    // Complete a full 4-King cycle so every player reigns once
    for (let decree = 0; decree < 4; decree++) {
      const snapDraw = engine.getSnapshot();
      expect(snapDraw.kingsState?.phase).toBe("draw");
      expect(snapDraw.kingsState?.slips).toHaveLength(4);

      for (let i = 0; i < 4; i++) {
        const cur = engine.getSnapshot().kingsState!;
        const undrawn = cur.slips.find(s => s.drawnByPlayerId === null)!;
        const pick = engine.pickKingSlip(undrawn.id);
        expect(pick.ok).toBe(true);
        expect(pick.slip?.role).not.toBeNull();
        // Cannot pick another slip while peeking
        expect(engine.pickKingSlip(undrawn.id).ok).toBe(false);
        const confirm = engine.confirmKingSlipPeek();
        expect(confirm.ok).toBe(true);
      }

      const revealSnap = engine.getSnapshot().kingsState!;
      expect(revealSnap.phase).toBe("king-reveal");
      expect(revealSnap.kingPlayerId).not.toBeNull();
      crownedIds.add(revealSnap.kingPlayerId!);

      // Verify exactly 1 King and unique secret numbers 1..3
      const kings = revealSnap.slips.filter(s => s.role === "king");
      const numbers = revealSnap.slips
        .filter(s => s.role === "number")
        .map(s => s.secretNumber)
        .sort((a, b) => (a ?? 0) - (b ?? 0));
      expect(kings).toHaveLength(1);
      expect(numbers).toEqual([1, 2, 3]);

      expect(engine.enterKingDecree()).toBe(true);

      // Spin secret numbers wheel to pick first number
      const spin = engine.spinWheel();
      expect(spin.ok).toBe(true);
      expect(spin.pickedSecretNumber).toBeGreaterThanOrEqual(1);
      expect(spin.pickedSecretNumber).toBeLessThanOrEqual(3);

      // Add a second number manually so dare spark draws a 2-player prompt
      const otherNum = spin.pickedSecretNumber === 1 ? 2 : 1;
      expect(engine.toggleCalledNumber(otherNum)).toBe(true);
      const spark = engine.drawKingDareSpark();
      expect(spark.dare?.players).toBe(2);
      expect(spark.formatted).toContain(`Number ${Math.min(spin.pickedSecretNumber!, otherNum)}`);
      expect(spark.formatted).toContain(`Number ${Math.max(spin.pickedSecretNumber!, otherNum)}`);

      const revealed = engine.revealCalledNumbers();
      expect(revealed.ok).toBe(true);
      expect(revealed.revealedPlayers).toHaveLength(2);
      expect(engine.getSnapshot().kingsState?.phase).toBe("act");

      if (decree === 2) {
        // Test refuse -> harmless forfeit path
        const pen = engine.drawPenalty();
        expect(pen.penalty).not.toBeNull();
        const res = engine.completeTurn("penalty");
        expect(res.turnStats.penaltiesTaken).toBe(1);
      } else {
        engine.beginGroupVote();
        engine.recordTurnVote({ loved: 2, interesting: 1, wantMore: 0 });
        const res = engine.completeTurn("king-completed");
        if (decree === 3) {
          expect(res.roundComplete).toBe(true);
          expect(res.turnStats.decreesCompleted).toBe(3);
          expect(res.badges.some(b => b.id === "most-called")).toBe(true);
          expect(res.badges.some(b => b.id === "fearless-subject")).toBe(true);
          expect(res.badges.some(b => b.id === "crowd-favorite")).toBe(true);
          expect(res.badges.some(b => b.id === "brave-skipper")).toBe(true);
        } else {
          expect(res.roundComplete).toBe(false);
        }
      }
    }

    // Fair-crown bag ensured all 4 distinct players wore the crown once
    expect(crownedIds.size).toBe(4);
  });

  it("runs Carrot in a Box end-to-end: twin wheel pairing, live sealed swapping while bluffing, lock on timeout, one-by-one unboxing, loser forfeit, and Bluff Badges", () => {
    let seq = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      randomInt: max => (seq++) % max
    });

    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.addPlayer("Sam", "Non-binary");
    expect(engine.setGameMode("carrot-in-a-box")).toBe(true);
    expect(engine.setCarrotTimerSeconds(15)).toBe(15);
    expect(engine.canStart()).toBe(true);

    const startSnap = engine.getSnapshot();
    expect(startSnap.wheelSlices.every(s => s.kind === "player")).toBe(true);
    expect(startSnap.askerSlices).toHaveLength(3);
    expect(startSnap.carrotState?.phase).toBe("idle");
    expect(startSnap.carrotTimerSeconds).toBe(15);

    const swappersSeen = new Set<string>();

    // Complete 3 duels so all 3 players face the Swapper hot seat once
    for (let duel = 0; duel < 3; duel++) {
      const spin = engine.spinWheel();
      expect(spin.ok).toBe(true);
      expect(spin.asker).not.toBeNull();
      expect(spin.winner).not.toBeNull();
      expect(spin.asker!.id).not.toBe(spin.winner!.id);
      swappersSeen.add(spin.winner!.id);

      // Cannot spin again mid-duel
      expect(engine.spinWheel().ok).toBe(false);

      const guardSnap = engine.getSnapshot().carrotState!;
      expect(guardSnap.phase).toBe("peek-guard");
      expect(guardSnap.carrotInitialBox === "bluffer" || guardSnap.carrotInitialBox === "swapper").toBe(true);

      // Bluffer privately peeks and closes the lid
      expect(engine.openCarrotPeek()).toBe(true);
      expect(engine.getSnapshot().carrotState?.phase).toBe("peek-open");
      expect(engine.closeCarrotPeek()).toBe(true);
      expect(engine.getSnapshot().carrotState?.phase).toBe("bluff");

      // Draw a swapper interrogation spark and a bluffer tactic spark
      const qSpark = engine.drawCarrotBluffSpark("swapper");
      expect(qSpark?.role).toBe("swapper");
      const bSpark = engine.drawCarrotBluffSpark("bluffer");
      expect(bSpark?.role).toBe("bluffer");

      // Live sealed swapping during bluff never reveals or awards winner early
      const initialBox = guardSnap.carrotInitialBox!;
      const shouldEndSwapped = duel === 1;
      if (shouldEndSwapped) {
        // Swap -> Swap back -> Swap again (3 live toggles while sealed)
        expect(engine.toggleCarrotSwap()).toEqual({ ok: true, boxesSwapped: true, swapCount: 1 });
        expect(engine.toggleCarrotSwap()).toEqual({ ok: true, boxesSwapped: false, swapCount: 2 });
        expect(engine.toggleCarrotSwap()).toEqual({ ok: true, boxesSwapped: true, swapCount: 3 });
      } else if (duel === 0) {
        // Swap -> Swap back so final state is kept
        expect(engine.toggleCarrotSwap()).toEqual({ ok: true, boxesSwapped: true, swapCount: 1 });
        expect(engine.toggleCarrotSwap()).toEqual({ ok: true, boxesSwapped: false, swapCount: 2 });
      }

      const midBluff = engine.getSnapshot().carrotState!;
      expect(midBluff.phase).toBe("bluff");
      expect(midBluff.winnerId).toBeNull();

      // Timer ends -> boxes lock sealed (unbox phase)
      const locked = engine.lockCarrotBoxes();
      expect(locked).toEqual({ ok: true, swapped: shouldEndSwapped });
      expect(engine.getSnapshot().carrotState?.phase).toBe("unbox");
      expect(engine.getSnapshot().carrotState?.winnerId).toBeNull();
      // Cannot swap after lock
      expect(engine.toggleCarrotSwap().ok).toBe(false);

      const expectedHolder = shouldEndSwapped
        ? initialBox === "bluffer"
          ? "swapper"
          : "bluffer"
        : initialBox;

      if (duel === 2) {
        // Test "Open both boxes" shortcut
        const openedAll = engine.openAllCarrotBoxes();
        expect(openedAll.ok).toBe(true);
        expect(openedAll.finalCarrotHolder).toBe(expectedHolder);
        expect(openedAll.winner).not.toBeNull();
        expect(openedAll.loser).not.toBeNull();
        expect(engine.getSnapshot().carrotState?.phase).toBe("reveal");
      } else {
        // Test one-by-one suspense unboxing
        const firstOpen = engine.openCarrotBox("swapper");
        expect(firstOpen.ok).toBe(true);
        expect(firstOpen.bothOpened).toBe(false);
        expect(firstOpen.boxHadCarrot).toBe(expectedHolder === "swapper");
        expect(firstOpen.winner).toBeNull();
        expect(engine.getSnapshot().carrotState?.phase).toBe("unbox");
        // Cannot re-open an already opened box
        expect(engine.openCarrotBox("swapper").ok).toBe(false);

        const secondOpen = engine.openCarrotBox("bluffer");
        expect(secondOpen.ok).toBe(true);
        expect(secondOpen.bothOpened).toBe(true);
        expect(secondOpen.boxHadCarrot).toBe(expectedHolder === "bluffer");
        expect(secondOpen.winner).not.toBeNull();
        expect(secondOpen.loser).not.toBeNull();
        expect(secondOpen.winner!.id).not.toBe(secondOpen.loser!.id);
        expect(engine.getSnapshot().carrotState?.phase).toBe("reveal");
      }

      if (duel === 1) {
        // Test loser forfeit path
        const pen = engine.drawPenalty();
        expect(pen.penalty).not.toBeNull();
        const res = engine.completeTurn("penalty");
        expect(res.turnStats.penaltiesTaken).toBe(1);
        expect(res.roundComplete).toBe(false);
      } else {
        engine.beginGroupVote();
        engine.recordTurnVote({ loved: 2, interesting: 1, wantMore: 0 });
        const res = engine.completeTurn("carrot-completed");
        if (duel === 2) {
          expect(res.roundComplete).toBe(true);
          expect(res.turnStats.carrotDuels).toBe(3);
          expect(res.turnStats.carrotSwaps).toBe(1);
          expect(res.badges.some(b => b.id === "carrot-hoarder")).toBe(true);
          expect(res.badges.some(b => b.id === "crowd-favorite")).toBe(true);
        } else {
          expect(res.roundComplete).toBe(false);
        }
      }

      expect(engine.getSnapshot().carrotState?.phase).toBe("idle");
    }

    expect(swappersSeen.size).toBe(3);

    // Preferences round-trip persists carrot-in-a-box mode and Bluff Clock duration
    const prefs = engine.exportPrefs();
    expect(prefs.gameMode).toBe("carrot-in-a-box");
    expect(prefs.carrotTimerSeconds).toBe(15);
    const restored = createGameEngine({ questions, penalties, challenges, kingDares, carrotBluffs });
    restored.hydratePrefs(prefs);
    expect(restored.getSnapshot().gameMode).toBe("carrot-in-a-box");
    expect(restored.getSnapshot().carrotTimerSeconds).toBe(15);
    expect(restored.getSnapshot().carrotState?.phase).toBe("idle");
  });

  it("runs Sing with a Twist end-to-end: custom songs, vibe filter, slot pull, 1-per-turn song reroll with locked twist, stage fright forfeit, and Karaoke Badges", () => {
    let seq = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      randomInt: max => (seq++) % max
    });

    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.addPlayer("Sam", "Non-binary");
    expect(engine.setGameMode("sing-with-a-twist")).toBe(true);
    expect(engine.getSnapshot().activeSongPoolCount).toBe(104); // 64 original + 20 Indie & Alt Pop + 20 OPM Hits
    expect(engine.setSingVibe("Indie & Alt Pop")).toBe(true);
    expect(engine.getSnapshot().activeSongPoolCount).toBe(20);
    expect(engine.setSingVibe("OPM Hits")).toBe(true);
    expect(engine.getSnapshot().activeSongPoolCount).toBe(20);
    expect(engine.setSingVibe("Pop Anthems")).toBe(true);

    // Custom song validation, add, duplicate rejection, and pool count
    expect(engine.addCustomSong("").ok).toBe(false);
    const added = engine.addCustomSong("Tala", "Sarah Geronimo");
    expect(added.ok).toBe(true);
    expect(engine.addCustomSong("tala").ok).toBe(false);
    expect(engine.getSnapshot().activeSongPoolCount).toBe(17); // 16 Pop Anthems + 1 Custom

    const singersSeen = new Set<string>();

    for (let turn = 0; turn < 3; turn++) {
      const spin = engine.spinWheel();
      expect(spin.ok).toBe(true);
      expect(spin.winner).not.toBeNull();
      singersSeen.add(spin.winner!.id);
      expect(engine.getSnapshot().singState?.phase).toBe("ready-to-pull");
      // Cannot spin mid-turn
      expect(engine.spinWheel().ok).toBe(false);

      // Pull arcade slot lever
      const pull = engine.pullSingSlotLever();
      expect(pull.ok).toBe(true);
      expect(pull.song).not.toBeNull();
      expect(pull.twist).not.toBeNull();
      expect(engine.getSnapshot().singState?.phase).toBe("rolling");
      expect(engine.finishSingSlotRoll()).toBe(true);
      expect(engine.getSnapshot().singState?.phase).toBe("perform");

      if (turn === 0) {
        // Use the 1 free Song Re-roll: song changes while Twist stays locked!
        const originalSongId = pull.song!.id;
        const lockedTwistId = pull.twist!.id;
        const reroll = engine.rerollSingSong();
        expect(reroll.ok).toBe(true);
        expect(reroll.song!.id).not.toBe(originalSongId);
        expect(engine.getSnapshot().singState?.currentTwist?.id).toBe(lockedTwistId);
        expect(engine.getSnapshot().singState?.lastRollScope).toBe("song-only");
        expect(engine.finishSingSlotRoll()).toBe(true);
        // Second reroll rejected
        expect(engine.rerollSingSong().ok).toBe(false);

        engine.beginGroupVote();
        engine.recordTurnVote({ loved: 4, interesting: 1, wantMore: 0 });
        const res = engine.completeTurn("sing-completed");
        expect(res.turnStats.songsCompleted).toBe(1);
        expect(res.turnStats.songRerollsUsed).toBe(1);
        expect(res.roundComplete).toBe(false);
      } else if (turn === 1) {
        // Stage fright -> harmless forfeit path
        const pen = engine.drawPenalty();
        expect(pen.penalty).not.toBeNull();
        const res = engine.completeTurn("penalty");
        expect(res.turnStats.penaltiesTaken).toBe(1);
        expect(res.roundComplete).toBe(false);
      } else {
        // Zero-reroll First-Take Pro completion finishing Round 1
        const res = engine.completeTurn("sing-completed");
        expect(res.roundComplete).toBe(true);
        expect(res.turnStats.songsCompleted).toBe(2);
        expect(res.badges.some(b => b.id === "showstopper")).toBe(true);
        expect(res.badges.some(b => b.id === "first-take-pro")).toBe(true);
        expect(res.badges.some(b => b.id === "crowd-favorite")).toBe(true);
        expect(res.badges.some(b => b.id === "brave-skipper")).toBe(true);
      }
    }

    expect(singersSeen.size).toBe(3);

    // Preferences round-trip persists sing mode, vibe, and custom songs
    const prefs = engine.exportPrefs();
    expect(prefs.gameMode).toBe("sing-with-a-twist");
    expect(prefs.selectedSingVibe).toBe("Pop Anthems");
    expect(prefs.customSongs).toEqual([{ title: "Tala", artist: "Sarah Geronimo" }]);
    const restored = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists
    });
    restored.hydratePrefs(prefs);
    expect(restored.getSnapshot().gameMode).toBe("sing-with-a-twist");
    expect(restored.getSnapshot().selectedSingVibe).toBe("Pop Anthems");
    expect(restored.getSnapshot().customSongs).toHaveLength(1);
    expect(restored.removeCustomSong(restored.getSnapshot().customSongs[0].id)).toBe(true);
    expect(restored.getSnapshot().customSongs).toHaveLength(0);
  });

  it("validates custom song YouTube links, persists them, and allows mid-turn karaoke override", () => {
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists
    });
    engine.setGameMode("sing-with-a-twist");
    engine.addPlayer("Maya");
    engine.addPlayer("Leo");

    // Rejects invalid / non-YouTube URL
    const bad = engine.addCustomSong("Bakit Ngayon Ka Lang", "Freestyle", "https://evil.example/watch?v=YiPE3U3QN1I");
    expect(bad.ok).toBe(false);
    expect(bad.error.toLowerCase()).toContain("youtube");

    // Extracts clean 11-char ID from youtu.be link
    const good = engine.addCustomSong("Tala", "Sarah Geronimo", "https://youtu.be/YiPE3U3QN1I?t=12");
    expect(good.ok).toBe(true);
    expect(good.song?.youtubeId).toBe("YiPE3U3QN1I");

    // Persists youtubeId across exportPrefs -> hydratePrefs
    const prefs = engine.exportPrefs();
    expect(prefs.customSongs).toEqual([
      { title: "Tala", artist: "Sarah Geronimo", youtubeId: "YiPE3U3QN1I" }
    ]);
    const restored = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists
    });
    restored.hydratePrefs(prefs);
    expect(restored.getSnapshot().customSongs[0]?.youtubeId).toBe("YiPE3U3QN1I");

    // Mid-turn karaoke override works only in perform phase and rejects invalid links
    expect(engine.setCurrentSingYoutubeId("https://www.youtube.com/watch?v=AP0gaRflGJI").ok).toBe(false);
    expect(engine.spinWheel().ok).toBe(true);
    expect(engine.pullSingSlotLever().ok).toBe(true);
    expect(engine.finishSingSlotRoll()).toBe(true);

    expect(engine.setCurrentSingYoutubeId("not-a-valid-link").ok).toBe(false);
    const swapped = engine.setCurrentSingYoutubeId("https://www.youtube.com/watch?v=AP0gaRflGJI");
    expect(swapped.ok).toBe(true);
    expect(swapped.youtubeId).toBe("AP0gaRflGJI");
    expect(engine.getSnapshot().singState?.currentSong?.youtubeId).toBe("AP0gaRflGJI");
  });

  it("supports The Impressionalist: pack filtering (40/30/30/100), clapperboard snap, 1-per-turn re-cast, Director's Twist, forfeits, and Cinema Badges", () => {
    let seq = 0;
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions,
      randomInt: max => (seq++) % max
    });

    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.addPlayer("Sam", "Non-binary");
    expect(engine.setGameMode("the-impressionalist")).toBe(true);

    // Pack pool counts
    expect(engine.getSnapshot().activeImpressionPoolCount).toBe(100);
    expect(engine.setImpressionPack("Hollywood Movies")).toBe(true);
    expect(engine.getSnapshot().activeImpressionPoolCount).toBe(40);
    expect(engine.setImpressionPack("TV & Streaming Series")).toBe(true);
    expect(engine.getSnapshot().activeImpressionPoolCount).toBe(30);
    expect(engine.setImpressionPack("Pinoy Cinema & Series")).toBe(true);
    expect(engine.getSnapshot().activeImpressionPoolCount).toBe(30);

    const performersSeen = new Set<string>();

    for (let turn = 0; turn < 3; turn++) {
      const spin = engine.spinWheel();
      expect(spin.ok).toBe(true);
      expect(spin.winner).not.toBeNull();
      performersSeen.add(spin.winner!.id);
      expect(engine.getSnapshot().impressionState?.phase).toBe("clapper");
      // Cannot spin again while a scene is active
      expect(engine.spinWheel().ok).toBe(false);

      // Snap clapperboard -> reveals cast card from active pack
      const snap = engine.snapClapperboard();
      expect(snap.ok).toBe(true);
      expect(snap.card).not.toBeNull();
      expect(snap.card?.pack).toBe("Pinoy Cinema & Series");
      expect(engine.getSnapshot().impressionState?.phase).toBe("perform");

      if (turn === 0) {
        // Draw & clear optional Director's Twist
        const twist = engine.drawDirectorTwist();
        expect(twist).not.toBeNull();
        expect(engine.getSnapshot().impressionState?.currentDirectorTwist?.id).toBe(twist!.id);
        engine.clearDirectorTwist();
        expect(engine.getSnapshot().impressionState?.currentDirectorTwist).toBeNull();

        // Use 1 free Re-cast lifeline
        const firstId = snap.card!.id;
        const recast = engine.recastImpression();
        expect(recast.ok).toBe(true);
        expect(recast.card?.id).not.toBe(firstId);
        // Second re-cast rejected
        expect(engine.recastImpression().ok).toBe(false);

        engine.beginGroupVote();
        engine.recordTurnVote({ loved: 3, interesting: 1, wantMore: 0 });
        const res = engine.completeTurn("impression-completed");
        expect(res.turnStats.impressionsCompleted).toBe(1);
        expect(res.turnStats.impressionRecastsUsed).toBe(1);
        expect(res.roundComplete).toBe(false);
      } else if (turn === 1) {
        // Cut! -> forfeit path
        const pen = engine.drawPenalty();
        expect(pen.penalty).not.toBeNull();
        const res = engine.completeTurn("penalty");
        expect(res.turnStats.penaltiesTaken).toBe(1);
        expect(res.roundComplete).toBe(false);
      } else {
        // One-take impression completing Round 1
        const res = engine.completeTurn("impression-completed");
        expect(res.roundComplete).toBe(true);
        expect(res.turnStats.impressionsCompleted).toBe(2);
        expect(res.badges.some(b => b.id === "oscar-winner")).toBe(true);
        expect(res.badges.some(b => b.id === "one-take-wonder")).toBe(true);
        expect(res.badges.some(b => b.id === "crowd-favorite")).toBe(true);
        expect(res.badges.some(b => b.id === "brave-skipper")).toBe(true);
      }
    }

    expect(performersSeen.size).toBe(3);

    // Preferences round-trip persists mode and casting pack
    const prefs = engine.exportPrefs();
    expect(prefs.gameMode).toBe("the-impressionalist");
    expect(prefs.selectedImpressionPack).toBe("Pinoy Cinema & Series");
    const restored = createGameEngine({
      questions,
      penalties,
      challenges,
      kingDares,
      carrotBluffs,
      singSongs,
      singTwists,
      impressions
    });
    restored.hydratePrefs(prefs);
    expect(restored.getSnapshot().gameMode).toBe("the-impressionalist");
    expect(restored.getSnapshot().selectedImpressionPack).toBe("Pinoy Cinema & Series");
  });
});

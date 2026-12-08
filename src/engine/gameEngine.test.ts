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
  type SingTwistItem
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

  it("caps wildcard slices at <= 3 and <= 25% of total wheel slices without color collisions", () => {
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
        stats: { ...emptyStats }
      }));

      const slices = buildWheelSlices(roster, true, 1);
      const wildcards = slices.filter(s => s.kind === "wildcard");
      const playerSlices = slices.filter(s => s.kind === "player");

      expect(playerSlices).toHaveLength(n);
      expect(wildcards.length).toBeLessThanOrEqual(3);
      expect(wildcards.length / slices.length).toBeLessThanOrEqual(0.25);

      for (let i = 0; i < slices.length; i++) {
        expect(slices[i].colorKey).not.toBe(slices[(i + 1) % slices.length].colorKey);
      }
    }
  });

  it("spins monotonically, draws all 120 Ice Breaker questions without repeat, then reshuffles", () => {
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
    for (let i = 0; i < 120; i++) {
      const draw = engine.drawQuestion();
      if (i < 119) {
        expect(draw.reshuffled).toBe(false);
        expect(seen.has(draw.question!.id)).toBe(false);
        seen.add(draw.question!.id);
      } else {
        expect(draw.reshuffled).toBe(true);
        sawReshuffle = true;
      }
    }
    expect(seen.size).toBe(120);
    expect(sawReshuffle).toBe(true);
  });

  it("handles wildcard slices (double question, pass to friend, group question, swap level)", () => {
    // With 3 players in Round 1, buildWheelSlices places 1 wildcard (double-question) at index 1
    const engine = createGameEngine({
      questions,
      penalties,
      challenges,
      randomInt: max => (max === 4 ? 1 : 0) // force landing on wildcard slice index 1
    });
    engine.addPlayer("Maya", "Female");
    engine.addPlayer("Leo", "Male");
    engine.addPlayer("Sam", "Non-binary");

    const spinDouble = engine.spinWheel();
    expect(spinDouble.wildcardKind).toBe("double-question");
    expect(spinDouble.question).not.toBeNull();
    expect(engine.getSnapshot().doubleRemaining).toBe(1);

    const secondDraw = engine.advanceDoubleQuestion();
    expect(secondDraw.question).not.toBeNull();
    expect(engine.getSnapshot().doubleRemaining).toBe(0);
    engine.completeTurn("answered");

    // Round 2 wildcard is pass-to-friend
    engine.startNextRound();
    const spinPass = engine.spinWheel();
    expect(spinPass.wildcardKind).toBe("pass-to-friend");
    expect(spinPass.pendingPassFrom).not.toBeNull();
    const targetId = engine.getSnapshot().players[2].id;
    const assigned = engine.assignPassedPlayer(targetId);
    expect(assigned.ok).toBe(true);
    expect(assigned.winner?.id).toBe(targetId);
    expect(assigned.question).not.toBeNull();
    engine.completeTurn("answered");

    // Round 3 wildcard is group-question
    engine.startNextRound();
    const spinGroup = engine.spinWheel();
    expect(spinGroup.wildcardKind).toBe("group-question");
    expect(spinGroup.winner).toBeNull();
    expect(spinGroup.question).not.toBeNull();
    engine.completeTurn("answered");

    // Round 4 wildcard is swap-level
    engine.startNextRound();
    expect(engine.getSnapshot().selectedLevel).toBe("Ice Breaker");
    const spinSwap = engine.spinWheel();
    expect(spinSwap.wildcardKind).toBe("swap-level");
    expect(engine.getSnapshot().selectedLevel).toBe("Getting Closer");
    expect(spinSwap.question?.level).toBe("Getting Closer");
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

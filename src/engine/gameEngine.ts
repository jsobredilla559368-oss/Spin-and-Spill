export const GAME_MODES = ["question-deck", "truth-or-dare"] as const;

export const LEVELS = [
  "Ice Breaker",
  "Getting Closer",
  "Deep Dive",
  "Fun & Silly"
] as const;

export const GENDERS = [
  "Prefer not to say",
  "Female",
  "Male",
  "Non-binary"
] as const;

export const WILDCARD_KINDS = [
  "double-question",
  "pass-to-friend",
  "group-question",
  "swap-level"
] as const;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const MAX_NAME_LENGTH = 20;

export type GameMode = (typeof GAME_MODES)[number];
export type TruthOrDareChoice = "truth" | "dare";
export type IntensityLevel = (typeof LEVELS)[number];
export type GenderOption = (typeof GENDERS)[number];
export type SliceColorKey =
  | "coral"
  | "gold"
  | "cobalt"
  | "emerald"
  | "berry"
  | "teal"
  | "wildcard-gold";
export type TurnOutcome =
  | "answered"
  | "penalty"
  | "skipped"
  | "challenge-completed"
  | "truth-completed"
  | "dare-completed";
export type WildcardKind = (typeof WILDCARD_KINDS)[number];

export interface FunModesConfig {
  wildcards: boolean;
  groupVote: boolean;
  timer: boolean;
  timerSeconds: 30 | 60;
  challenges: boolean;
  badges: boolean;
}

export const DEFAULT_FUN_MODES: FunModesConfig = {
  wildcards: true,
  groupVote: true,
  timer: false,
  timerSeconds: 30,
  challenges: true,
  badges: true
};

export interface PlayerStats {
  answered: number;
  penaltiesTaken: number;
  challengesCompleted: number;
  truthsCompleted: number;
  daresCompleted: number;
  timesAsked: number;
  lovedVotes: number;
  currentStreak: number;
  bestStreak: number;
}

export interface Player {
  id: string;
  name: string;
  gender: GenderOption;
  playedThisRound: boolean;
  stats: PlayerStats;
}

export interface QuestionItem {
  id: string;
  level: IntensityLevel | string;
  category: string;
  text: string;
}

export interface PenaltyItem {
  id: string;
  type: "physical" | "spoken";
  text: string;
}

export interface ChallengeItem {
  id: string;
  category: string;
  text: string;
}

export interface WheelSlice {
  id: string;
  kind: "player" | "wildcard";
  label: string;
  fullLabel: string;
  playerId?: string;
  wildcardKind?: WildcardKind;
  colorKey: SliceColorKey;
}

export interface PronounSet {
  subject: "she" | "he" | "they";
  object: "her" | "him" | "them";
  possessive: "her" | "his" | "their";
}

export interface LevelSummary {
  level: IntensityLevel;
  total: number;
  remaining: number;
  active: boolean;
}

export interface RoundStats {
  answered: number;
  skipped: number;
  penaltiesTaken: number;
  challengesCompleted: number;
  truthsCompleted: number;
  daresCompleted: number;
}

export interface VoteCounts {
  loved: number;
  interesting: number;
  wantMore: number;
}

export interface RoundBadge {
  id: string;
  title: string;
  winners: string[];
  metric: string;
}

export interface ValidationResult {
  ok: boolean;
  value: string;
  error: string;
}

export interface SpinResult {
  ok: boolean;
  error?: string;
  winnerSliceIndex?: number;
  winnerSlice?: WheelSlice;
  winner?: Player | null;
  askerSliceIndex?: number;
  askerSlice?: WheelSlice | null;
  asker?: Player | null;
  pronouns?: PronounSet | null;
  wildcardKind?: WildcardKind | null;
  pendingPassFrom?: Player | null;
  sliceAngle?: number;
  wheelRotation?: number;
  innerWheelRotation?: number;
  question?: QuestionItem | null;
  challenge?: ChallengeItem | null;
  remaining?: number;
  total?: number;
  reshuffled?: boolean;
}

export interface DrawQuestionResult {
  question: QuestionItem | null;
  remaining: number;
  total: number;
  reshuffled: boolean;
}

export interface DrawPenaltyResult {
  penalty: PenaltyItem | null;
  canSwap: boolean;
  reshuffled: boolean;
}

export interface TurnCompletionResult {
  roundNumber: number;
  roundComplete: boolean;
  playedCount: number;
  totalPlayers: number;
  turnStats: RoundStats;
  badges: RoundBadge[];
}

export interface GameSnapshot {
  gameMode: GameMode;
  players: Player[];
  wheelSlices: WheelSlice[];
  askerSlices: WheelSlice[];
  selectedLevel: IntensityLevel;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  roundNumber: number;
  wheelRotation: number;
  innerWheelRotation: number;
  activePlayer: Player | null;
  activeAsker: Player | null;
  activePronouns: PronounSet | null;
  activeWildcard: WildcardKind | null;
  doubleRemaining: number;
  pendingPassFrom: Player | null;
  truthOrDareChoice: TruthOrDareChoice | null;
  currentQuestion: QuestionItem | null;
  currentChallenge: ChallengeItem | null;
  currentPenalty: PenaltyItem | null;
  awaitingVote: boolean;
  canStart: boolean;
  playedCount: number;
  turnStats: RoundStats;
  levels: LevelSummary[];
}

export interface SavedPreferences {
  gameMode?: GameMode;
  players: Array<{ name: string; gender: GenderOption }>;
  selectedLevel: IntensityLevel;
  penaltiesEnabled: boolean;
  funModes?: Partial<FunModesConfig>;
}

const SLICE_KEYS: readonly SliceColorKey[] = ["coral", "gold", "cobalt", "emerald", "berry", "teal"];
const PLAYER_TONAL_KEYS: readonly SliceColorKey[] = ["coral", "cobalt", "emerald", "berry", "teal"];

const WILDCARD_META: Record<WildcardKind, { short: string; full: string }> = {
  "double-question": { short: "Double", full: "Double Question" },
  "pass-to-friend": { short: "Pass", full: "Pass to a Friend" },
  "group-question": { short: "Group", full: "Group Question" },
  "swap-level": { short: "Swap Level", full: "Swap Level" }
};

function emptyPlayerStats(): PlayerStats {
  return {
    answered: 0,
    penaltiesTaken: 0,
    challengesCompleted: 0,
    truthsCompleted: 0,
    daresCompleted: 0,
    timesAsked: 0,
    lovedVotes: 0,
    currentStreak: 0,
    bestStreak: 0
  };
}

/**
 * Cryptographically uniform integer in [0, max) using rejection sampling.
 */
export function defaultRandomInt(max: number): number {
  if (max <= 0) return 0;
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let value: number;
    do {
      globalThis.crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}

/**
 * Fisher-Yates shuffle returning a new array without mutating input.
 */
export function shuffleArray<T>(items: readonly T[], randomInt: (max: number) => number = defaultRandomInt): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Validate a candidate player name for requiredness, max 20 chars, uniqueness, and 12-player cap.
 */
export function validatePlayerName(rawName: string, existingPlayers: readonly Pick<Player, "name">[] = []): ValidationResult {
  const trimmed = typeof rawName === "string" ? rawName.trim() : "";
  if (existingPlayers.length >= MAX_PLAYERS) {
    return {
      ok: false,
      value: trimmed,
      error: `Maximum of ${MAX_PLAYERS} players reached. Remove a player before adding another.`
    };
  }
  if (!trimmed) {
    return {
      ok: false,
      value: "",
      error: "Enter a player name before adding."
    };
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      value: trimmed,
      error: `Keep player names to ${MAX_NAME_LENGTH} characters or fewer.`
    };
  }
  const lower = trimmed.toLowerCase();
  if (existingPlayers.some(p => p.name.toLowerCase() === lower)) {
    return {
      ok: false,
      value: trimmed,
      error: `"${trimmed}" is already in this game. Enter a distinct name.`
    };
  }
  return { ok: true, value: trimmed, error: "" };
}

/**
 * Resolve neutral pronoun wording from the optional gender field.
 * Used strictly for turn prompt wording, never for question filtering.
 */
export function getPronouns(gender: GenderOption | string): PronounSet {
  if (gender === "Female") return { subject: "she", object: "her", possessive: "her" };
  if (gender === "Male") return { subject: "he", object: "him", possessive: "his" };
  return { subject: "they", object: "them", possessive: "their" };
}

/**
 * Assign 4 palette slice keys across N slices so adjacent wedges never collide.
 */
export function assignSliceColors(count: number): SliceColorKey[] {
  if (count <= 0) return [];
  const colors: SliceColorKey[] = [];
  for (let i = 0; i < count; i++) {
    colors.push(SLICE_KEYS[i % SLICE_KEYS.length]);
  }
  if (count > 1 && colors[count - 1] === colors[0]) {
    colors[count - 1] = colors[count - 2] === SLICE_KEYS[1] ? SLICE_KEYS[2] : SLICE_KEYS[1];
  }
  return colors;
}

/**
 * Build wheel slices with equal player representation and up to 3 wildcard slices
 * capped at <= 25% of the wheel. Zero adjacent color collisions.
 */
export function buildWheelSlices(
  players: readonly Player[],
  wildcardsEnabled: boolean,
  roundNumber = 1
): WheelSlice[] {
  if (players.length === 0) return [];

  const wildcardCount =
    wildcardsEnabled && players.length >= 3 ? Math.min(3, Math.floor(players.length / 3)) : 0;

  if (wildcardCount === 0) {
    const colors = assignSliceColors(players.length);
    return players.map((p, i) => ({
      id: p.id,
      kind: "player",
      label: p.name,
      fullLabel: p.name,
      playerId: p.id,
      colorKey: colors[i]
    }));
  }

  // Spread wildcard slots evenly after player indices
  const insertAfterIndices = new Set<number>();
  for (let w = 0; w < wildcardCount; w++) {
    const slot = Math.floor(((w + 1) * players.length) / (wildcardCount + 1)) - 1;
    insertAfterIndices.add(Math.max(0, Math.min(players.length - 1, slot)));
  }

  const raw: Array<Omit<WheelSlice, "colorKey">> = [];
  let wildSeq = 0;
  players.forEach((p, idx) => {
    raw.push({
      id: p.id,
      kind: "player",
      label: p.name,
      fullLabel: p.name,
      playerId: p.id
    });
    if (insertAfterIndices.has(idx)) {
      const kind = WILDCARD_KINDS[(roundNumber - 1 + wildSeq) % WILDCARD_KINDS.length];
      wildSeq++;
      raw.push({
        id: `wc-${kind}-${wildSeq}`,
        kind: "wildcard",
        label: WILDCARD_META[kind].short,
        fullLabel: WILDCARD_META[kind].full,
        wildcardKind: kind
      });
    }
  });

  // Assign wildcard-gold to wildcards and vivid party hues to players without collisions
  const assigned: WheelSlice[] = raw.map((item, idx) => ({
    ...item,
    colorKey:
      item.kind === "wildcard" ? "wildcard-gold" : PLAYER_TONAL_KEYS[idx % PLAYER_TONAL_KEYS.length]
  }));

  for (let i = 0; i < assigned.length; i++) {
    if (assigned[i].kind !== "player") continue;
    const prev = assigned[(i - 1 + assigned.length) % assigned.length].colorKey;
    const next = assigned[(i + 1) % assigned.length].colorKey;
    if (assigned[i].colorKey === prev || assigned[i].colorKey === next) {
      const candidate = PLAYER_TONAL_KEYS.find(c => c !== prev && c !== next);
      if (candidate) assigned[i].colorKey = candidate;
    }
  }

  return assigned;
}

/**
 * Derive end-of-round badges strictly from real observed player counts.
 * Returns an empty array if no player satisfies any real threshold.
 */
export function computeRoundBadges(
  players: readonly Player[],
  gameMode: GameMode = "question-deck"
): RoundBadge[] {
  if (players.length === 0) return [];
  const badges: RoundBadge[] = [];

  const addTopBadge = (
    id: string,
    title: string,
    pickMetric: (p: Player) => number,
    minValue: number,
    formatMetric: (v: number) => string
  ) => {
    let bestVal = 0;
    for (const p of players) {
      const v = pickMetric(p);
      if (v > bestVal) bestVal = v;
    }
    if (bestVal < minValue) return;
    const winners = players.filter(p => pickMetric(p) === bestVal).map(p => p.name);
    badges.push({ id, title, winners, metric: formatMetric(bestVal) });
  };

  if (gameMode === "truth-or-dare") {
    addTopBadge(
      "daredevil",
      "Daredevil",
      p => p.stats.daresCompleted,
      1,
      v => `${v} ${v === 1 ? "dare" : "dares"}`
    );
    addTopBadge(
      "truth-seeker",
      "Truth Seeker",
      p => p.stats.truthsCompleted,
      1,
      v => `${v} ${v === 1 ? "truth" : "truths"}`
    );
    addTopBadge(
      "crowd-favorite",
      "Crowd Favorite",
      p => p.stats.lovedVotes,
      1,
      v => `${v} loved votes`
    );
    addTopBadge(
      "brave-skipper",
      "Brave Skipper",
      p => p.stats.penaltiesTaken,
      1,
      v => `${v} forfeits`
    );
    addTopBadge(
      "unbroken-streak",
      "Unbroken Streak",
      p => p.stats.bestStreak,
      2,
      v => `${v} in a row`
    );
    return badges;
  }

  addTopBadge(
    "most-open",
    "Most Open",
    p => p.stats.answered,
    1,
    v => `${v} answered`
  );
  addTopBadge(
    "crowd-favorite",
    "Crowd Favorite",
    p => p.stats.lovedVotes,
    1,
    v => `${v} loved votes`
  );
  addTopBadge(
    "brave-skipper",
    "Brave Skipper",
    p => p.stats.penaltiesTaken,
    1,
    v => `${v} penalties`
  );
  addTopBadge(
    "unbroken-streak",
    "Unbroken Streak",
    p => p.stats.bestStreak,
    2,
    v => `${v} in a row`
  );

  return badges;
}

/**
 * Pure, testable Spin & Know game engine managing players, decks, wheel spins,
 * fun modes (wildcards, group vote, timer, challenges, badges), penalties, and rounds.
 */
export function createGameEngine(options: {
  questions?: readonly QuestionItem[];
  penalties?: readonly PenaltyItem[];
  challenges?: readonly ChallengeItem[];
  randomInt?: (max: number) => number;
} = {}) {
  const {
    questions = [],
    penalties = [],
    challenges = [],
    randomInt = defaultRandomInt
  } = options;

  const questionsByLevel = new Map<IntensityLevel, QuestionItem[]>();
  for (const level of LEVELS) {
    questionsByLevel.set(level, []);
  }
  for (const q of questions) {
    if ((LEVELS as readonly string[]).includes(q.level)) {
      questionsByLevel.get(q.level as IntensityLevel)!.push(q);
    }
  }

  let gameMode: GameMode = "question-deck";
  let players: Player[] = [];
  let selectedLevel: IntensityLevel = LEVELS[0];
  let penaltiesEnabled = true;
  let funModes: FunModesConfig = { ...DEFAULT_FUN_MODES };
  let roundNumber = 1;
  let wheelRotation = 0;
  let innerWheelRotation = 0;
  let activePlayerId: string | null = null;
  let activeAskerId: string | null = null;
  let truthOrDareChoice: TruthOrDareChoice | null = null;
  let lastTodPair: { askerId: string; answererId: string } | null = null;
  let activeWildcard: WildcardKind | null = null;
  let doubleRemaining = 0;
  let pendingPassFromId: string | null = null;
  let currentQuestion: QuestionItem | null = null;
  let currentChallenge: ChallengeItem | null = null;
  let currentPenalty: PenaltyItem | null = null;
  let awaitingVote = false;
  let turnStats: RoundStats = {
    answered: 0,
    skipped: 0,
    penaltiesTaken: 0,
    challengesCompleted: 0,
    truthsCompleted: 0,
    daresCompleted: 0
  };

  function clearTransientTurn(): void {
    activePlayerId = null;
    activeAskerId = null;
    truthOrDareChoice = null;
    activeWildcard = null;
    doubleRemaining = 0;
    pendingPassFromId = null;
    currentQuestion = null;
    currentChallenge = null;
    currentPenalty = null;
    awaitingVote = false;
  }

  const decks = new Map<IntensityLevel, QuestionItem[]>();
  for (const level of LEVELS) {
    decks.set(level, shuffleArray(questionsByLevel.get(level) || [], randomInt));
  }

  let penaltyDeck = shuffleArray(penalties, randomInt);
  let spokenPenaltyDeck = shuffleArray(
    penalties.filter(p => p.type === "spoken"),
    randomInt
  );
  let challengeDeck = shuffleArray(challenges, randomInt);

  let nextPlayerSeq = 1;

  function addPlayer(rawName: string, gender: string = "Prefer not to say"): { ok: boolean; error: string; player: Player | null } {
    const check = validatePlayerName(rawName, players);
    if (!check.ok) return { ok: false, error: check.error, player: null };
    const safeGender: GenderOption = (GENDERS as readonly string[]).includes(gender)
      ? (gender as GenderOption)
      : "Prefer not to say";
    const player: Player = {
      id: `p-${nextPlayerSeq++}`,
      name: check.value,
      gender: safeGender,
      playedThisRound: false,
      stats: emptyPlayerStats()
    };
    players = [...players, player];
    return { ok: true, error: "", player };
  }

  function removePlayer(playerId: string): boolean {
    const before = players.length;
    players = players.filter(p => p.id !== playerId);
    if (
      activePlayerId === playerId ||
      activeAskerId === playerId ||
      pendingPassFromId === playerId
    ) {
      clearTransientTurn();
    }
    if (lastTodPair && (lastTodPair.askerId === playerId || lastTodPair.answererId === playerId)) {
      lastTodPair = null;
    }
    return players.length !== before;
  }

  function setGameMode(mode: GameMode): boolean {
    if (!(GAME_MODES as readonly string[]).includes(mode)) return false;
    gameMode = mode;
    clearTransientTurn();
    return true;
  }

  function chooseTruthOrDare(choice: TruthOrDareChoice): boolean {
    if (gameMode !== "truth-or-dare" || !activePlayerId || !activeAskerId) return false;
    if (choice !== "truth" && choice !== "dare") return false;
    truthOrDareChoice = choice;
    currentPenalty = null;
    return true;
  }

  function canStart(): boolean {
    return players.length >= MIN_PLAYERS && players.length <= MAX_PLAYERS;
  }

  function setLevel(level: IntensityLevel): boolean {
    if (!LEVELS.includes(level)) return false;
    selectedLevel = level;
    return true;
  }

  function setPenaltiesEnabled(enabled: boolean): boolean {
    penaltiesEnabled = Boolean(enabled);
    if (!penaltiesEnabled && currentPenalty) {
      currentPenalty = null;
    }
    return penaltiesEnabled;
  }

  function setFunModes(patch: Partial<FunModesConfig>): FunModesConfig {
    const nextTimerSeconds = patch.timerSeconds === 60 ? 60 : patch.timerSeconds === 30 ? 30 : funModes.timerSeconds;
    funModes = {
      wildcards: typeof patch.wildcards === "boolean" ? patch.wildcards : funModes.wildcards,
      groupVote: typeof patch.groupVote === "boolean" ? patch.groupVote : funModes.groupVote,
      timer: typeof patch.timer === "boolean" ? patch.timer : funModes.timer,
      timerSeconds: nextTimerSeconds,
      challenges: typeof patch.challenges === "boolean" ? patch.challenges : funModes.challenges,
      badges: typeof patch.badges === "boolean" ? patch.badges : funModes.badges
    };
    return { ...funModes };
  }

  function getLevelSummary(): LevelSummary[] {
    return LEVELS.map(level => {
      const total = questionsByLevel.get(level)?.length ?? 0;
      const remaining = decks.get(level)?.length ?? 0;
      return {
        level,
        total,
        remaining,
        active: level === selectedLevel
      };
    });
  }

  function drawQuestion(): DrawQuestionResult {
    const levelPool = questionsByLevel.get(selectedLevel) || [];
    const total = levelPool.length;
    if (total === 0) {
      return { question: null, remaining: 0, total: 0, reshuffled: false };
    }
    let deck = decks.get(selectedLevel) || [];
    let reshuffled = false;
    if (deck.length === 0) {
      deck = shuffleArray(levelPool, randomInt);
      decks.set(selectedLevel, deck);
      reshuffled = true;
    }
    const question = deck.pop() || null;
    currentQuestion = question;
    currentChallenge = null;
    currentPenalty = null;
    return {
      question,
      remaining: deck.length,
      total,
      reshuffled
    };
  }

  function drawChallenge(): ChallengeItem | null {
    if (challenges.length === 0) return null;
    if (challengeDeck.length === 0) {
      challengeDeck = shuffleArray(challenges, randomInt);
    }
    const item = challengeDeck.pop() || null;
    currentChallenge = item;
    currentQuestion = null;
    currentPenalty = null;
    return item;
  }

  function switchChallengeToQuestion(): DrawQuestionResult {
    return drawQuestion();
  }

  function advanceDoubleQuestion(): DrawQuestionResult {
    if (doubleRemaining > 0) {
      doubleRemaining--;
    }
    return drawQuestion();
  }

  function assignPassedPlayer(targetPlayerId: string): DrawQuestionResult & { ok: boolean; winner: Player | null } {
    const target = players.find(p => p.id === targetPlayerId) || null;
    if (!target) {
      return { ok: false, winner: null, question: null, remaining: 0, total: 0, reshuffled: false };
    }
    pendingPassFromId = null;
    activePlayerId = target.id;
    const draw = drawQuestion();
    return { ok: true, winner: target, ...draw };
  }

  function spinWheel(): SpinResult {
    if (!canStart()) {
      return { ok: false, error: `Add at least ${MIN_PLAYERS} players to spin.` };
    }

    if (gameMode === "truth-or-dare") {
      const slices = buildWheelSlices(players, false, roundNumber);
      const sliceAngle = 360 / slices.length;

      const answererIndex = randomInt(slices.length);
      const answerer = players[answererIndex];

      const rawCandidates = slices.map((_, i) => i).filter(i => i !== answererIndex);
      const nonRepeating =
        players.length >= 3 && lastTodPair
          ? rawCandidates.filter(
              i => !(players[i].id === lastTodPair!.askerId && answerer.id === lastTodPair!.answererId)
            )
          : rawCandidates;
      const candidates = nonRepeating.length > 0 ? nonRepeating : rawCandidates;
      const askerIndex = candidates[randomInt(candidates.length)];
      const asker = players[askerIndex];

      const jitterPct = (randomInt(41) - 20) / 100;
      const targetSliceAngle = (answererIndex + 0.5 + jitterPct) * sliceAngle;
      const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = (7 + randomInt(3)) * 360;
      wheelRotation += fullSpins + deltaMod;

      const innerJitterPct = (randomInt(41) - 20) / 100;
      const targetInnerAngle = (askerIndex + 0.5 + innerJitterPct) * sliceAngle;
      const desiredInnerMod = (360 - (targetInnerAngle % 360) + 360) % 360;
      const currentInnerMod = ((innerWheelRotation % 360) + 360) % 360;
      const ccwDeltaMod = (currentInnerMod - desiredInnerMod + 360) % 360;
      const innerFullSpins = (5 + randomInt(3)) * 360;
      innerWheelRotation -= innerFullSpins + ccwDeltaMod;

      clearTransientTurn();
      activePlayerId = answerer.id;
      activeAskerId = asker.id;
      truthOrDareChoice = null;
      lastTodPair = { askerId: asker.id, answererId: answerer.id };

      return {
        ok: true,
        winnerSliceIndex: answererIndex,
        winnerSlice: slices[answererIndex],
        winner: answerer,
        askerSliceIndex: askerIndex,
        askerSlice: slices[askerIndex],
        asker,
        pronouns: getPronouns(answerer.gender),
        wildcardKind: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        innerWheelRotation,
        question: null,
        challenge: null,
        remaining: 0,
        total: 0,
        reshuffled: false
      };
    }

    const slices = buildWheelSlices(players, funModes.wildcards, roundNumber);
    const winnerSliceIndex = randomInt(slices.length);
    const winnerSlice = slices[winnerSliceIndex];

    const sliceAngle = 360 / slices.length;
    const jitterPct = (randomInt(41) - 20) / 100;
    const targetSliceAngle = (winnerSliceIndex + 0.5 + jitterPct) * sliceAngle;

    const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const fullSpins = (7 + randomInt(3)) * 360;
    wheelRotation += fullSpins + deltaMod;

    // Reset transient turn state
    clearTransientTurn();

    if (winnerSlice.kind === "player" && winnerSlice.playerId) {
      const winner = players.find(p => p.id === winnerSlice.playerId) || players[0];
      activePlayerId = winner.id;

      // 1-in-8 chance of a bonus challenge card when enabled
      if (funModes.challenges && challenges.length > 0 && randomInt(8) === 0) {
        const challenge = drawChallenge();
        return {
          ok: true,
          winnerSliceIndex,
          winnerSlice,
          winner,
          pronouns: getPronouns(winner.gender),
          wildcardKind: null,
          pendingPassFrom: null,
          sliceAngle,
          wheelRotation,
          question: null,
          challenge,
          remaining: decks.get(selectedLevel)?.length ?? 0,
          total: questionsByLevel.get(selectedLevel)?.length ?? 0,
          reshuffled: false
        };
      }

      const draw = drawQuestion();
      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice,
        winner,
        pronouns: getPronouns(winner.gender),
        wildcardKind: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        challenge: null,
        ...draw
      };
    }

    // Wildcard slice landed
    const kind = winnerSlice.wildcardKind || "group-question";
    activeWildcard = kind;

    if (kind === "pass-to-friend") {
      const chooser = players[randomInt(players.length)];
      pendingPassFromId = chooser.id;
      activePlayerId = null;
      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice,
        winner: null,
        pronouns: null,
        wildcardKind: kind,
        pendingPassFrom: chooser,
        sliceAngle,
        wheelRotation,
        question: null,
        challenge: null,
        remaining: decks.get(selectedLevel)?.length ?? 0,
        total: questionsByLevel.get(selectedLevel)?.length ?? 0,
        reshuffled: false
      };
    }

    if (kind === "group-question") {
      activePlayerId = null;
      const draw = drawQuestion();
      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice,
        winner: null,
        pronouns: null,
        wildcardKind: kind,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        challenge: null,
        ...draw
      };
    }

    if (kind === "swap-level") {
      const nextIdx = (LEVELS.indexOf(selectedLevel) + 1) % LEVELS.length;
      selectedLevel = LEVELS[nextIdx];
    }

    if (kind === "double-question") {
      doubleRemaining = 1;
    }

    const pickedPlayer = players[randomInt(players.length)];
    activePlayerId = pickedPlayer.id;
    const draw = drawQuestion();
    return {
      ok: true,
      winnerSliceIndex,
      winnerSlice,
      winner: pickedPlayer,
      pronouns: getPronouns(pickedPlayer.gender),
      wildcardKind: kind,
      pendingPassFrom: null,
      sliceAngle,
      wheelRotation,
      challenge: null,
      ...draw
    };
  }

  function drawPenalty(): DrawPenaltyResult {
    if (!penaltiesEnabled || penalties.length === 0) {
      currentPenalty = null;
      return { penalty: null, canSwap: false, reshuffled: false };
    }
    let reshuffled = false;
    if (penaltyDeck.length === 0) {
      penaltyDeck = shuffleArray(penalties, randomInt);
      reshuffled = true;
    }
    const penalty = penaltyDeck.pop() || null;
    currentPenalty = penalty;
    return {
      penalty,
      canSwap: penalty?.type === "physical",
      reshuffled
    };
  }

  function swapToSpokenPenalty(): DrawPenaltyResult {
    const allSpoken = penalties.filter(p => p.type === "spoken");
    if (allSpoken.length === 0) {
      return { penalty: currentPenalty, canSwap: false, reshuffled: false };
    }
    let reshuffled = false;
    if (spokenPenaltyDeck.length === 0) {
      spokenPenaltyDeck = shuffleArray(allSpoken, randomInt);
      reshuffled = true;
    }
    let next = spokenPenaltyDeck.pop() || null;
    if (currentPenalty && next && next.id === currentPenalty.id && allSpoken.length > 1) {
      if (spokenPenaltyDeck.length === 0) {
        spokenPenaltyDeck = shuffleArray(allSpoken, randomInt);
        reshuffled = true;
      }
      const alt = spokenPenaltyDeck.pop() || null;
      spokenPenaltyDeck.unshift(next);
      next = alt;
    }
    currentPenalty = next;
    return { penalty: next, canSwap: false, reshuffled };
  }

  function beginGroupVote(): void {
    awaitingVote = true;
  }

  function recordTurnVote(votes: VoteCounts): void {
    const loved = Math.max(0, Math.floor(votes.loved || 0));
    if (activePlayerId && loved > 0) {
      players = players.map(p =>
        p.id === activePlayerId
          ? { ...p, stats: { ...p.stats, lovedVotes: p.stats.lovedVotes + loved } }
          : p
      );
    }
    awaitingVote = false;
  }

  function completeTurn(outcome: TurnOutcome): TurnCompletionResult {
    if (outcome === "answered") {
      turnStats.answered++;
    } else if (outcome === "challenge-completed") {
      turnStats.answered++;
      turnStats.challengesCompleted++;
    } else if (outcome === "truth-completed") {
      turnStats.answered++;
      turnStats.truthsCompleted++;
    } else if (outcome === "dare-completed") {
      turnStats.answered++;
      turnStats.daresCompleted++;
    } else if (outcome === "penalty") {
      turnStats.skipped++;
      turnStats.penaltiesTaken++;
    } else {
      turnStats.skipped++;
    }

    if (activePlayerId || activeAskerId) {
      players = players.map(p => {
        if (p.id === activePlayerId) {
          const didAnswer =
            outcome === "answered" ||
            outcome === "challenge-completed" ||
            outcome === "truth-completed" ||
            outcome === "dare-completed";
          const nextStreak = didAnswer ? p.stats.currentStreak + 1 : 0;
          return {
            ...p,
            playedThisRound: true,
            stats: {
              ...p.stats,
              answered: p.stats.answered + (didAnswer ? 1 : 0),
              challengesCompleted:
                p.stats.challengesCompleted + (outcome === "challenge-completed" ? 1 : 0),
              truthsCompleted:
                p.stats.truthsCompleted + (outcome === "truth-completed" ? 1 : 0),
              daresCompleted:
                p.stats.daresCompleted + (outcome === "dare-completed" ? 1 : 0),
              penaltiesTaken: p.stats.penaltiesTaken + (outcome === "penalty" ? 1 : 0),
              currentStreak: nextStreak,
              bestStreak: Math.max(p.stats.bestStreak, nextStreak)
            }
          };
        }
        if (p.id === activeAskerId) {
          return {
            ...p,
            stats: {
              ...p.stats,
              timesAsked: p.stats.timesAsked + 1
            }
          };
        }
        return p;
      });
    }

    clearTransientTurn();

    const roundComplete = players.length >= MIN_PLAYERS && players.every(p => p.playedThisRound);
    const badges = roundComplete && funModes.badges ? computeRoundBadges(players, gameMode) : [];

    return {
      roundNumber,
      roundComplete,
      playedCount: players.filter(p => p.playedThisRound).length,
      totalPlayers: players.length,
      turnStats: { ...turnStats },
      badges
    };
  }

  function startNextRound(): number {
    roundNumber++;
    turnStats = {
      answered: 0,
      skipped: 0,
      penaltiesTaken: 0,
      challengesCompleted: 0,
      truthsCompleted: 0,
      daresCompleted: 0
    };
    players = players.map(p => ({
      ...p,
      playedThisRound: false,
      stats: emptyPlayerStats()
    }));
    lastTodPair = null;
    clearTransientTurn();
    return roundNumber;
  }

  function getSnapshot(): GameSnapshot {
    const activePlayer = players.find(p => p.id === activePlayerId) || null;
    const activeAsker = players.find(p => p.id === activeAskerId) || null;
    const pendingPassFrom = players.find(p => p.id === pendingPassFromId) || null;
    const isTod = gameMode === "truth-or-dare";
    return {
      gameMode,
      players: players.map(p => ({ ...p, stats: { ...p.stats } })),
      wheelSlices: buildWheelSlices(players, isTod ? false : funModes.wildcards, roundNumber),
      askerSlices: isTod ? buildWheelSlices(players, false, roundNumber) : [],
      selectedLevel,
      penaltiesEnabled,
      funModes: { ...funModes },
      roundNumber,
      wheelRotation,
      innerWheelRotation,
      activePlayer,
      activeAsker,
      activePronouns: activePlayer ? getPronouns(activePlayer.gender) : null,
      activeWildcard,
      doubleRemaining,
      pendingPassFrom,
      truthOrDareChoice,
      currentQuestion,
      currentChallenge,
      currentPenalty,
      awaitingVote,
      canStart: canStart(),
      playedCount: players.filter(p => p.playedThisRound).length,
      turnStats: { ...turnStats },
      levels: getLevelSummary()
    };
  }

  function exportPrefs(): SavedPreferences {
    return {
      gameMode,
      players: players.map(({ name, gender }) => ({ name, gender })),
      selectedLevel,
      penaltiesEnabled,
      funModes: { ...funModes }
    };
  }

  function hydratePrefs(saved: Partial<SavedPreferences> | null | undefined): void {
    if (!saved || typeof saved !== "object") return;
    if (typeof saved.gameMode === "string" && (GAME_MODES as readonly string[]).includes(saved.gameMode)) {
      gameMode = saved.gameMode as GameMode;
    }
    if (Array.isArray(saved.players)) {
      players = [];
      for (const item of saved.players) {
        if (item && typeof item.name === "string") {
          addPlayer(item.name, item.gender);
        }
      }
    }
    if (typeof saved.selectedLevel === "string" && (LEVELS as readonly string[]).includes(saved.selectedLevel)) {
      selectedLevel = saved.selectedLevel as IntensityLevel;
    }
    if (typeof saved.penaltiesEnabled === "boolean") {
      penaltiesEnabled = saved.penaltiesEnabled;
    }
    if (saved.funModes && typeof saved.funModes === "object") {
      setFunModes(saved.funModes);
    }
  }

  return {
    addPlayer,
    removePlayer,
    canStart,
    setGameMode,
    chooseTruthOrDare,
    setLevel,
    setPenaltiesEnabled,
    setFunModes,
    getLevelSummary,
    drawQuestion,
    drawChallenge,
    switchChallengeToQuestion,
    advanceDoubleQuestion,
    assignPassedPlayer,
    spinWheel,
    drawPenalty,
    swapToSpokenPenalty,
    beginGroupVote,
    recordTurnVote,
    completeTurn,
    startNextRound,
    getSnapshot,
    exportPrefs,
    hydratePrefs
  };
}

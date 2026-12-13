import { extractYoutubeVideoId } from "../utils/youtube";

export const GAME_MODES = [
  "question-deck",
  "truth-or-dare",
  "kings-game",
  "carrot-in-a-box",
  "sing-with-a-twist",
  "the-impressionalist"
] as const;

export const IMPRESSION_PACKS = [
  "All Casts",
  "Hollywood Movies",
  "TV & Streaming Series",
  "Pinoy Cinema & Series"
] as const;

export const DIRECTOR_TWISTS: readonly { id: string; title: string; text: string }[] = [
  { id: "dt-01", title: "Whispered Secret", text: "Deliver the entire line in a tense, dramatic library whisper." },
  { id: "dt-02", title: "Overacted Soap Opera", text: "Gasp loudly, clutch your chest, and look dramatically off to the side mid-line." },
  { id: "dt-03", title: "Double-Speed Rush", text: "Deliver the whole line at frantic auctioneer speed like you are late for a flight." },
  { id: "dt-04", title: "Slow-Motion Cinema", text: "Stretch every syllable to half speed with epic movie-finale hand gestures." },
  { id: "dt-05", title: "Stone-Face Drama", text: "Keep zero facial expression while pouring 100% drama into your voice." },
  { id: "dt-06", title: "Happy Tears", text: "Act like you are bursting with joyful tears while saying every single word." },
  { id: "dt-07", title: "Suspense Trailer", text: "Deliver the quote like a booming deep-voiced blockbuster trailer narrator." },
  { id: "dt-08", title: "Holding Back Laughter", text: "Try to deliver the line seriously while fighting back bursts of giggles." },
  { id: "dt-09", title: "Back-Row Broadway", text: "Project to the farthest wall with huge theatrical stage arms and grand flair." },
  { id: "dt-10", title: "Breaking News Read", text: "Deliver the quote like a serious evening anchor reading urgent headline news." },
  { id: "dt-11", title: "Hype Commercial", text: "Pitch the movie line like an overexcited late-night infomercial host." },
  { id: "dt-12", title: "Eye-Contact Lock", text: "Hold unblinking, dead-serious eye contact with the friend across from you." },
  { id: "dt-13", title: "Prop Spotlight", text: "Grab any random nearby object and treat it like a dramatic movie prop." },
  { id: "dt-14", title: "Whisper-to-Shout", text: "Start tiny and timid on the opening words, then finish at full stadium volume." },
  { id: "dt-15", title: "One-Foot Balance", text: "Act out the entire scene while balancing gracefully on one foot." },
  { id: "dt-16", title: "Action-Hero Poses", text: "Strike three bold superhero poses while delivering your line." },
  { id: "dt-17", title: "Royal Tea Accent", text: "Perform the quote like a posh period-drama aristocrat sipping invisible tea." },
  { id: "dt-18", title: "Silent-Film Flair", text: "Over-exaggerate every emotion with giant classic silent-cinema hand gestures." }
];

export const SING_VIBES = [
  "All Vibes",
  "Pop Anthems",
  "Throwbacks",
  "Disney & Movies",
  "Karaoke Classics",
  "Indie & Alt Pop",
  "OPM Hits"
] as const;

export const MAX_CUSTOM_SONGS = 30;
export const MAX_SONG_TITLE_LENGTH = 48;

export const LEVELS = [
  "Ice Breaker",
  "Getting Closer",
  "Deep Dive",
  "Fun & Silly",
  "Hot Seat",
  "After Hours"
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

export const WILDCARD_TIERS = ["vip", "action", "curse", "doom", "jackpot"] as const;
export const WILDCARD_INTENSITIES = ["standard", "chaos"] as const;
export const PENALTY_TIERS = ["mild", "bold", "doom"] as const;
export const PENALTY_SPICES = ["all", "mild", "bold-doom"] as const;
export const PLAY_SETTINGS = ["in-person", "remote"] as const;
export const WILDCARD_MECHANICS = [
  "grant-shield",
  "skip-safe",
  "dealers-choice",
  "draw-two",
  "draw-four",
  "reverse-neighbor",
  "pass-to-friend",
  "group-all-in",
  "swap-level",
  "curse-question",
  "doom-penalty",
  "doom-double",
  "doom-roulette",
  "doom-bankrupt",
  "jackpot-double-shield",
  "jackpot-steal-shield",
  "jackpot-crown-streak",
  "jackpot-tribute",
  "jackpot-shield-boost"
] as const;

export const MIN_PLAYERS = 2;
export const MIN_KINGS_GAME_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_NAME_LENGTH = 20;

export type GameMode = (typeof GAME_MODES)[number];
export type TruthOrDareChoice = "truth" | "dare";
export type KingsGamePhase = "draw" | "king-reveal" | "decree" | "act";
export type CarrotBoxPhase = "idle" | "peek-guard" | "peek-open" | "bluff" | "unbox" | "reveal";
export type CarrotBoxOwner = "bluffer" | "swapper";
export type CarrotTimerSeconds = 15 | 30 | 60;
export type SingVibe = (typeof SING_VIBES)[number];
export type SingPhase = "idle" | "ready-to-pull" | "rolling" | "perform";
export type ImpressionPack = (typeof IMPRESSION_PACKS)[number];
export type ImpressionPhase = "idle" | "clapper" | "perform";
export type IntensityLevel = (typeof LEVELS)[number];
export type GenderOption = (typeof GENDERS)[number];
export type SliceColorKey =
  | "coral"
  | "gold"
  | "cobalt"
  | "emerald"
  | "berry"
  | "teal"
  | "wildcard-gold"
  | "wildcard-doom"
  | "wildcard-jackpot";
export type TurnOutcome =
  | "answered"
  | "penalty"
  | "skipped"
  | "challenge-completed"
  | "truth-completed"
  | "dare-completed"
  | "king-completed"
  | "carrot-completed"
  | "sing-completed"
  | "impression-completed";
export type WildcardKind = (typeof WILDCARD_KINDS)[number];
export type WildcardTier = (typeof WILDCARD_TIERS)[number];
export type WildcardSlot = "wild" | "doom" | "jackpot";
export type WildcardIntensity = (typeof WILDCARD_INTENSITIES)[number];
export type PenaltyTier = (typeof PENALTY_TIERS)[number];
export type PenaltySpice = (typeof PENALTY_SPICES)[number];
export type PlaySetting = (typeof PLAY_SETTINGS)[number];
export type WildcardMechanic = (typeof WILDCARD_MECHANICS)[number];
export type WildcardPhase = "sealed" | "revealed" | "victim-pick" | "resolved";

export interface FunModesConfig {
  wildcards: boolean;
  wildcardIntensity: WildcardIntensity;
  groupVote: boolean;
  timer: boolean;
  timerSeconds: 30 | 60;
  challenges: boolean;
  badges: boolean;
}

export const DEFAULT_FUN_MODES: FunModesConfig = {
  wildcards: true,
  wildcardIntensity: "standard",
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
  timesKing: number;
  timesCalled: number;
  kingDaresCompleted: number;
  carrotWins: number;
  successfulBluffs: number;
  successfulReads: number;
  songsCompleted: number;
  firstTakeSongs: number;
  impressionsCompleted: number;
  oneTakeImpressions: number;
  wildcardsPlayed: number;
  doomsSurvived: number;
  jackpotsHit: number;
  shieldsUsed: number;
  deflectsUsed: number;
  lovedVotes: number;
  currentStreak: number;
  bestStreak: number;
}

export interface Player {
  id: string;
  name: string;
  gender: GenderOption;
  playedThisRound: boolean;
  shields: number;
  deflects: number;
  stats: PlayerStats;
}

export interface WildcardCardItem {
  id: string;
  tier: WildcardTier;
  mechanic: WildcardMechanic;
  indexCode: string;
  title: string;
  subtitle: string;
  ruleText: string;
  curseBanner: string | null;
  questionCount: number;
  penaltyCount: number;
  forceLevel: IntensityLevel | null;
  forceTimerSeconds: number | null;
  remoteFriendly?: boolean;
}

export interface WildcardTurnState {
  phase: WildcardPhase;
  slotType: WildcardSlot;
  card: WildcardCardItem;
  holderId: string;
  targetId: string | null;
  shieldBlocked: boolean;
  sequenceNumber: number;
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
  tier: PenaltyTier;
  category: string;
  remoteFriendly: boolean;
  text: string;
}

export interface ChallengeItem {
  id: string;
  category: string;
  remoteFriendly?: boolean;
  text: string;
}

export interface KingDareItem {
  id: string;
  players: 1 | 2;
  category: string;
  text: string;
}

export interface CarrotBluffItem {
  id: string;
  role: "bluffer" | "swapper";
  category: string;
  text: string;
}

export interface CarrotBoxState {
  phase: CarrotBoxPhase;
  blufferId: string | null;
  swapperId: string | null;
  carrotInitialBox: CarrotBoxOwner | null;
  boxesSwapped: boolean;
  swapCount: number;
  openedBoxes: {
    bluffer: boolean;
    swapper: boolean;
  };
  swapperChoseSwap: boolean | null;
  finalCarrotHolder: CarrotBoxOwner | null;
  winnerId: string | null;
  loserId: string | null;
  currentBluffSpark: CarrotBluffItem | null;
  duelNumber: number;
}

export interface SingSongItem {
  id: string;
  title: string;
  artist: string;
  vibe: Exclude<SingVibe, "All Vibes"> | "Custom";
  era: string;
  youtubeId?: string | null;
}

export interface SingTwistItem {
  id: string;
  category: "Vocal Style" | "Acting & Stage" | "Crowd Play";
  title: string;
  text: string;
}

export interface SingTwistState {
  phase: SingPhase;
  singerId: string | null;
  currentSong: SingSongItem | null;
  currentTwist: SingTwistItem | null;
  songRerollsLeft: number;
  rollNonce: number;
  lastRollScope: "both" | "song-only";
  performanceNumber: number;
}

export interface ImpressionItem {
  id: string;
  pack: Exclude<ImpressionPack, "All Casts">;
  actor: string;
  character: string;
  work: string;
  year: string;
  line: string;
  deliveryCue: string;
  imagePath: string | null;
  imageCredit: string | null;
}

export interface DirectorTwistItem {
  id: string;
  title: string;
  text: string;
}

export interface ImpressionState {
  phase: ImpressionPhase;
  performerId: string | null;
  currentCard: ImpressionItem | null;
  currentDirectorTwist: DirectorTwistItem | null;
  recastsLeft: number;
  sceneNumber: number;
}

export interface KingSlip {
  id: string;
  slotNumber: number;
  drawnByPlayerId: string | null;
  role: "king" | "number" | null;
  secretNumber: number | null;
}

export interface KingsGameState {
  phase: KingsGamePhase;
  slips: KingSlip[];
  drawPlayerIndex: number;
  currentDrawerId: string | null;
  peekingSlipId: string | null;
  kingPlayerId: string | null;
  calledNumbers: number[];
  currentDareSpark: KingDareItem | null;
  formattedDareSpark: string | null;
  decreeNumber: number;
}

export interface WheelSlice {
  id: string;
  kind: "player" | "wildcard" | "number";
  label: string;
  fullLabel: string;
  playerId?: string;
  wildcardKind?: WildcardKind;
  wildcardSlot?: WildcardSlot;
  secretNumber?: number;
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
  decreesCompleted: number;
  carrotDuels: number;
  carrotSwaps: number;
  successfulBluffs: number;
  songsCompleted: number;
  songRerollsUsed: number;
  impressionsCompleted: number;
  impressionRecastsUsed: number;
  wildcardsDrawn: number;
  doomsTriggered: number;
  jackpotsTriggered: number;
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
  wildcardSlot?: WildcardSlot | null;
  wildcardCard?: WildcardCardItem | null;
  pendingPassFrom?: Player | null;
  sliceAngle?: number;
  wheelRotation?: number;
  innerWheelRotation?: number;
  pickedSecretNumber?: number | null;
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
  penaltySpice: PenaltySpice;
  playSetting: PlaySetting;
  activePenaltyPoolCount: number;
  funModes: FunModesConfig;
  roundNumber: number;
  wheelRotation: number;
  innerWheelRotation: number;
  activePlayer: Player | null;
  activeAsker: Player | null;
  activePronouns: PronounSet | null;
  activeWildcard: WildcardKind | null;
  wildcardState: WildcardTurnState | null;
  activeCurse: WildcardCardItem | null;
  wildcardNote: string | null;
  doubleRemaining: number;
  questionTotal: number;
  penaltiesRemaining: number;
  penaltyTotal: number;
  pendingPassFrom: Player | null;
  truthOrDareChoice: TruthOrDareChoice | null;
  currentQuestion: QuestionItem | null;
  currentChallenge: ChallengeItem | null;
  currentPenalty: PenaltyItem | null;
  awaitingVote: boolean;
  canStart: boolean;
  minPlayersRequired: number;
  playedCount: number;
  turnStats: RoundStats;
  levels: LevelSummary[];
  kingsState: KingsGameState | null;
  carrotState: CarrotBoxState | null;
  carrotTimerSeconds: CarrotTimerSeconds;
  singState: SingTwistState | null;
  selectedSingVibe: SingVibe;
  customSongs: SingSongItem[];
  activeSongPoolCount: number;
  impressionState: ImpressionState | null;
  selectedImpressionPack: ImpressionPack;
  activeImpressionPoolCount: number;
}

export interface SavedPreferences {
  gameMode?: GameMode;
  players: Array<{ name: string; gender: GenderOption; shields?: number; deflects?: number }>;
  selectedLevel: IntensityLevel;
  penaltiesEnabled: boolean;
  penaltySpice?: PenaltySpice;
  playSetting?: PlaySetting;
  funModes?: Partial<FunModesConfig>;
  carrotTimerSeconds?: CarrotTimerSeconds;
  selectedSingVibe?: SingVibe;
  customSongs?: Array<{ title: string; artist?: string; youtubeId?: string }>;
  selectedImpressionPack?: ImpressionPack;
}

export interface EngineFullState {
  gameMode: GameMode;
  players: Player[];
  nextPlayerSeq: number;
  selectedLevel: IntensityLevel;
  penaltiesEnabled: boolean;
  penaltySpice: PenaltySpice;
  playSetting: PlaySetting;
  funModes: FunModesConfig;
  roundNumber: number;
  wheelRotation: number;
  innerWheelRotation: number;
  activePlayerId: string | null;
  activeAskerId: string | null;
  truthOrDareChoice: TruthOrDareChoice | null;
  activeWildcard: WildcardKind | null;
  wildcardState: WildcardTurnState | null;
  wildcardSeq: number;
  activeCurse: WildcardCardItem | null;
  wildcardNote: string | null;
  activeTurnWasDoom: boolean;
  doubleRemaining: number;
  questionTotal: number;
  penaltiesRemaining: number;
  penaltyTotal: number;
  pendingPassFromId: string | null;
  currentQuestion: QuestionItem | null;
  currentChallenge: ChallengeItem | null;
  currentPenalty: PenaltyItem | null;
  awaitingVote: boolean;
  turnStats: RoundStats;
  kingsState: KingsGameState | null;
  kingDealAssignments: Array<[string, { role: "king" | "number"; secretNumber: number | null }]>;
  kingDecreeSeq: number;
  carrotState: CarrotBoxState | null;
  carrotTimerSeconds: CarrotTimerSeconds;
  carrotDuelSeq: number;
  singState: SingTwistState | null;
  selectedSingVibe: SingVibe;
  customSongs: SingSongItem[];
  customSongSeq: number;
  singPerformanceSeq: number;
  impressionState: ImpressionState | null;
  selectedImpressionPack: ImpressionPack;
  impressionSceneSeq: number;
}

const SLICE_KEYS: readonly SliceColorKey[] = ["coral", "gold", "cobalt", "emerald", "berry", "teal"];
const PLAYER_TONAL_KEYS: readonly SliceColorKey[] = ["coral", "cobalt", "emerald", "berry", "teal"];

const FALLBACK_WILDCARD_CARDS: readonly WildcardCardItem[] = [
  {
    id: "wc-fb-1",
    tier: "action",
    mechanic: "draw-two",
    indexCode: "+2",
    title: "UNO Draw Two",
    subtitle: "Double Question Stack",
    ruleText: "Answer 2 questions back to back before your turn ends.",
    curseBanner: null,
    questionCount: 2,
    penaltyCount: 0,
    forceLevel: null,
    forceTimerSeconds: null
  },
  {
    id: "wc-fb-2",
    tier: "action",
    mechanic: "pass-to-friend",
    indexCode: "PASS",
    title: "Hot Potato Pass",
    subtitle: "Pick Any Target",
    ruleText: "Choose any friend at the table to answer this question.",
    curseBanner: null,
    questionCount: 1,
    penaltyCount: 0,
    forceLevel: null,
    forceTimerSeconds: null
  },
  {
    id: "wc-fb-3",
    tier: "action",
    mechanic: "group-all-in",
    indexCode: "ALL",
    title: "All-In Table Question",
    subtitle: "Everyone Answers",
    ruleText: "Every player at the table answers this prompt together.",
    curseBanner: null,
    questionCount: 1,
    penaltyCount: 0,
    forceLevel: null,
    forceTimerSeconds: null
  },
  {
    id: "wc-fb-4",
    tier: "doom",
    mechanic: "doom-penalty",
    indexCode: "DOOM",
    title: "The Card of Doom",
    subtitle: "Instant House Forfeit",
    ruleText: "Draw an immediate forfeit card unless you burn a Golden Shield.",
    curseBanner: null,
    questionCount: 0,
    penaltyCount: 1,
    forceLevel: "Deep Dive",
    forceTimerSeconds: null
  },
  {
    id: "wc-fb-5",
    tier: "jackpot",
    mechanic: "jackpot-double-shield",
    indexCode: "+2SH",
    title: "Platinum Double Aegis",
    subtitle: "Royal Vault Jackpot",
    ruleText: "Stash +2 Golden Shields straight into your carry-over vault and enjoy a safe turn.",
    curseBanner: null,
    questionCount: 0,
    penaltyCount: 0,
    forceLevel: null,
    forceTimerSeconds: null,
    remoteFriendly: true
  }
];

function emptyPlayerStats(): PlayerStats {
  return {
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
}

export function buildSecretNumberSlices(subjectCount: number): WheelSlice[] {
  if (subjectCount <= 0) return [];
  const colors = assignSliceColors(subjectCount);
  return Array.from({ length: subjectCount }, (_, idx) => {
    const num = idx + 1;
    return {
      id: `num-${num}`,
      kind: "number" as const,
      label: `#${num}`,
      fullLabel: `Number ${num}`,
      secretNumber: num,
      colorKey: colors[idx]
    };
  });
}

function formatKingDareText(dare: KingDareItem | null, calledNumbers: readonly number[]): string | null {
  if (!dare) return null;
  const firstLabel = calledNumbers.length >= 1 ? `Number ${calledNumbers[0]}` : "Number ?";
  const secondLabel = calledNumbers.length >= 2 ? `Number ${calledNumbers[1]}` : "another number";
  return dare.text.replace(/\{A\}/g, firstLabel).replace(/\{B\}/g, secondLabel);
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
 * Build wheel slices with equal player representation plus gleaming Gold WILD,
 * Obsidian DOOM, and Royal Sapphire JACKPOT slices for 2-12 players. Zero adjacent color collisions.
 */
export function buildWheelSlices(
  players: readonly Player[],
  wildcardsEnabled: boolean,
  roundNumber = 1,
  wildcardIntensity: WildcardIntensity = "standard"
): WheelSlice[] {
  if (players.length === 0) return [];

  let wildcardCount = 0;
  if (wildcardsEnabled && players.length >= 2) {
    if (wildcardIntensity === "chaos") {
      wildcardCount =
        players.length === 2
          ? 3
          : players.length <= 4
            ? 4
            : players.length <= 7
              ? 5
              : players.length <= 10
                ? 6
                : 7;
    } else {
      wildcardCount =
        players.length === 2
          ? 2
          : players.length <= 8
            ? 3
            : 4;
    }
  }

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

  // Spread WILD / DOOM / JACKPOT slices evenly after player indices so every player keeps 1 equal slice
  const insertsAfter = new Map<number, number>();
  for (let w = 0; w < wildcardCount; w++) {
    const slot = Math.floor((w * players.length) / wildcardCount);
    const clamped = Math.max(0, Math.min(players.length - 1, slot));
    insertsAfter.set(clamped, (insertsAfter.get(clamped) ?? 0) + 1);
  }

  const SPECIAL_SLOTS: readonly WildcardSlot[] = ["wild", "doom", "jackpot"];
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
    const toInsert = insertsAfter.get(idx) ?? 0;
    for (let k = 0; k < toInsert; k++) {
      const slotType: WildcardSlot = SPECIAL_SLOTS[(wildSeq + roundNumber - 1) % SPECIAL_SLOTS.length];
      const compatKind = WILDCARD_KINDS[(roundNumber - 1 + wildSeq) % WILDCARD_KINDS.length];
      wildSeq++;
      raw.push({
        id: `wc-${slotType}-${wildSeq}`,
        kind: "wildcard",
        label: slotType === "doom" ? "DOOM" : slotType === "jackpot" ? "JACKPOT" : "WILD",
        fullLabel:
          slotType === "doom"
            ? "Card of Doom"
            : slotType === "jackpot"
              ? "Sapphire Jackpot"
              : "Casino Wild Card",
        wildcardKind: compatKind,
        wildcardSlot: slotType
      });
    }
  });

  // Assign Gold to WILD, Obsidian to DOOM, Royal Sapphire to JACKPOT, and vivid party hues to players without collisions
  const assigned: WheelSlice[] = raw.map((item, idx) => ({
    ...item,
    colorKey:
      item.kind === "wildcard"
        ? item.wildcardSlot === "doom"
          ? "wildcard-doom"
          : item.wildcardSlot === "jackpot"
            ? "wildcard-jackpot"
            : "wildcard-gold"
        : PLAYER_TONAL_KEYS[idx % PLAYER_TONAL_KEYS.length]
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

  if (gameMode === "kings-game") {
    addTopBadge(
      "most-called",
      "Most Called Subject",
      p => p.stats.timesCalled,
      1,
      v => `${v} ${v === 1 ? "decree" : "decrees"}`
    );
    addTopBadge(
      "fearless-subject",
      "Fearless Subject",
      p => p.stats.kingDaresCompleted,
      1,
      v => `${v} completed`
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

  if (gameMode === "carrot-in-a-box") {
    addTopBadge(
      "carrot-hoarder",
      "Carrot Hoarder",
      p => p.stats.carrotWins,
      1,
      v => `${v} ${v === 1 ? "carrot" : "carrots"}`
    );
    addTopBadge(
      "master-bluffer",
      "Master Bluffer",
      p => p.stats.successfulBluffs,
      1,
      v => `${v} ${v === 1 ? "bluff" : "bluffs"}`
    );
    addTopBadge(
      "lie-detector",
      "Human Lie Detector",
      p => p.stats.successfulReads,
      1,
      v => `${v} ${v === 1 ? "read" : "reads"}`
    );
    addTopBadge(
      "crowd-favorite",
      "Crowd Favorite",
      p => p.stats.lovedVotes,
      1,
      v => `${v} loved votes`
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

  if (gameMode === "sing-with-a-twist") {
    addTopBadge(
      "showstopper",
      "Showstopper",
      p => p.stats.songsCompleted,
      1,
      v => `${v} ${v === 1 ? "song" : "songs"}`
    );
    addTopBadge(
      "first-take-pro",
      "First-Take Pro",
      p => p.stats.firstTakeSongs,
      1,
      v => `${v} zero-reroll`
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

  if (gameMode === "the-impressionalist") {
    addTopBadge(
      "oscar-winner",
      "Oscar Winner",
      p => p.stats.impressionsCompleted,
      1,
      v => `${v} ${v === 1 ? "role" : "roles"}`
    );
    addTopBadge(
      "one-take-wonder",
      "One-Take Wonder",
      p => p.stats.oneTakeImpressions,
      1,
      v => `${v} one-take`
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
    "high-roller",
    "High Roller",
    p => p.stats.wildcardsPlayed,
    1,
    v => `${v} ${v === 1 ? "wildcard" : "wildcards"}`
  );
  addTopBadge(
    "jackpot-winner",
    "Jackpot Winner",
    p => p.stats.jackpotsHit,
    1,
    v => `${v} ${v === 1 ? "jackpot" : "jackpots"}`
  );
  addTopBadge(
    "doom-survivor",
    "Doom Survivor",
    p => p.stats.doomsSurvived,
    1,
    v => `${v} ${v === 1 ? "doom" : "dooms"}`
  );
  addTopBadge(
    "shield-master",
    "Shield Master",
    p => p.stats.shieldsUsed,
    1,
    v => `${v} ${v === 1 ? "block" : "blocks"}`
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
  kingDares?: readonly KingDareItem[];
  carrotBluffs?: readonly CarrotBluffItem[];
  singSongs?: readonly SingSongItem[];
  singTwists?: readonly SingTwistItem[];
  impressions?: readonly ImpressionItem[];
  wildcards?: readonly WildcardCardItem[];
  randomInt?: (max: number) => number;
} = {}) {
  const {
    questions = [],
    penalties = [],
    challenges = [],
    kingDares = [],
    carrotBluffs = [],
    singSongs = [],
    singTwists = [],
    impressions = [],
    wildcards = FALLBACK_WILDCARD_CARDS,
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
  let penaltySpice: PenaltySpice = "all";
  let playSetting: PlaySetting = "in-person";
  let lastPenaltyPoolKey: "mild" | "mild-bold" | "bold-doom" | "doom" = "mild-bold";
  let funModes: FunModesConfig = { ...DEFAULT_FUN_MODES };
  let roundNumber = 1;
  let wheelRotation = 0;
  let innerWheelRotation = 0;
  let activePlayerId: string | null = null;
  let activeAskerId: string | null = null;
  let truthOrDareChoice: TruthOrDareChoice | null = null;
  let lastTodPair: { askerId: string; answererId: string } | null = null;
  let activeWildcard: WildcardKind | null = null;
  let wildcardState: WildcardTurnState | null = null;
  let wildcardSeq = 0;
  let activeCurse: WildcardCardItem | null = null;
  let wildcardNote: string | null = null;
  let activeTurnWasDoom = false;
  let doubleRemaining = 0;
  let questionTotal = 1;
  let penaltiesRemaining = 0;
  let penaltyTotal = 1;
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
    daresCompleted: 0,
    decreesCompleted: 0,
    carrotDuels: 0,
    carrotSwaps: 0,
    successfulBluffs: 0,
    songsCompleted: 0,
    songRerollsUsed: 0,
    impressionsCompleted: 0,
    impressionRecastsUsed: 0,
    wildcardsDrawn: 0,
    doomsTriggered: 0,
    jackpotsTriggered: 0
  };

  const wildcardPool = wildcards.length > 0 ? [...wildcards] : [...FALLBACK_WILDCARD_CARDS];
  const wildOnlyPool = wildcardPool.filter(c => c.tier !== "doom" && c.tier !== "jackpot");
  const doomOnlyPool = wildcardPool.filter(c => c.tier === "doom");
  const jackpotOnlyPool = wildcardPool.filter(c => c.tier === "jackpot");
  let wildCardDeck: WildcardCardItem[] = shuffleArray(
    wildOnlyPool.length > 0 ? wildOnlyPool : wildcardPool,
    randomInt
  );
  let doomCardDeck: WildcardCardItem[] = shuffleArray(
    doomOnlyPool.length > 0 ? doomOnlyPool : wildcardPool,
    randomInt
  );
  let jackpotCardDeck: WildcardCardItem[] = shuffleArray(
    jackpotOnlyPool.length > 0 ? jackpotOnlyPool : FALLBACK_WILDCARD_CARDS.filter(c => c.tier === "jackpot"),
    randomInt
  );

  function drawWildcardCard(slotType: WildcardSlot): WildcardCardItem {
    // JACKPOT always deals a Sapphire Jackpot card; DOOM always deals a Doom card;
    // WILD deals VIP/Action/Curse with a rare 1-in-8 Doom ambush.
    const filterSetting = (pool: WildcardCardItem[]) => {
      if (playSetting !== "remote") return pool;
      const remoteOnly = pool.filter(c => c.remoteFriendly !== false);
      return remoteOnly.length > 0 ? remoteOnly : pool;
    };
    const activeJackpotPool = filterSetting(
      jackpotOnlyPool.length > 0
        ? jackpotOnlyPool
        : FALLBACK_WILDCARD_CARDS.filter(c => c.tier === "jackpot")
    );
    const activeDoomPool = filterSetting(doomOnlyPool);
    const activeWildPool = filterSetting(wildOnlyPool.length > 0 ? wildOnlyPool : wildcardPool);

    if (slotType === "jackpot" && activeJackpotPool.length > 0) {
      let picked: WildcardCardItem | undefined;
      for (let tries = 0; tries < 2; tries++) {
        if (jackpotCardDeck.length === 0) {
          jackpotCardDeck = shuffleArray(activeJackpotPool, randomInt);
        }
        while (jackpotCardDeck.length > 0) {
          const candidate = jackpotCardDeck.pop()!;
          if (playSetting !== "remote" || candidate.remoteFriendly !== false) {
            picked = candidate;
            break;
          }
        }
        if (picked) break;
      }
      return picked ?? activeJackpotPool[0];
    }

    const useDoom =
      activeDoomPool.length > 0 &&
      (slotType === "doom" || (activeWildPool.length > 0 && randomInt(8) === 0));
    if (useDoom) {
      let picked: WildcardCardItem | undefined;
      for (let tries = 0; tries < 2; tries++) {
        if (doomCardDeck.length === 0) {
          doomCardDeck = shuffleArray(activeDoomPool, randomInt);
        }
        while (doomCardDeck.length > 0) {
          const candidate = doomCardDeck.pop()!;
          if (playSetting !== "remote" || candidate.remoteFriendly !== false) {
            picked = candidate;
            break;
          }
        }
        if (picked) break;
      }
      return picked ?? activeDoomPool[0];
    }
    let picked: WildcardCardItem | undefined;
    for (let tries = 0; tries < 2; tries++) {
      if (wildCardDeck.length === 0) {
        wildCardDeck = shuffleArray(activeWildPool, randomInt);
      }
      while (wildCardDeck.length > 0) {
        const candidate = wildCardDeck.pop()!;
        if (playSetting !== "remote" || candidate.remoteFriendly !== false) {
          picked = candidate;
          break;
        }
      }
      if (picked) break;
    }
    return picked ?? activeWildPool[0];
  }

  function isHarmfulWildcard(card: WildcardCardItem): boolean {
    return (
      card.tier === "doom" ||
      card.tier === "curse" ||
      card.mechanic === "draw-two" ||
      card.mechanic === "draw-four"
    );
  }

  let kingsState: KingsGameState | null = null;
  let kingDealAssignments = new Map<string, { role: "king" | "number"; secretNumber: number | null }>();
  let kingDecreeSeq = 0;

  let carrotState: CarrotBoxState | null = null;
  let carrotTimerSeconds: CarrotTimerSeconds = 30;
  let carrotDuelSeq = 0;
  let lastCarrotPair: { blufferId: string; swapperId: string } | null = null;
  let carrotBluffDeck = shuffleArray(carrotBluffs, randomInt);

  function resetCarrotIdle(): void {
    carrotState = {
      phase: "idle",
      blufferId: null,
      swapperId: null,
      carrotInitialBox: null,
      boxesSwapped: false,
      swapCount: 0,
      openedBoxes: {
        bluffer: false,
        swapper: false
      },
      swapperChoseSwap: null,
      finalCarrotHolder: null,
      winnerId: null,
      loserId: null,
      currentBluffSpark: null,
      duelNumber: carrotDuelSeq
    };
  }

  let singState: SingTwistState | null = null;
  let selectedSingVibe: SingVibe = "All Vibes";
  let customSongs: SingSongItem[] = [];
  let customSongSeq = 1;
  let singPerformanceSeq = 0;

  function getActiveSongPool(): SingSongItem[] {
    const builtIn =
      selectedSingVibe === "All Vibes"
        ? [...singSongs]
        : singSongs.filter(s => s.vibe === selectedSingVibe);
    return [...builtIn, ...customSongs];
  }

  let singSongDeck: SingSongItem[] = shuffleArray(getActiveSongPool(), randomInt);
  let singTwistDeck: SingTwistItem[] = shuffleArray(singTwists, randomInt);

  function resetSingIdle(): void {
    singState = {
      phase: "idle",
      singerId: null,
      currentSong: null,
      currentTwist: null,
      songRerollsLeft: 1,
      rollNonce: 0,
      lastRollScope: "both",
      performanceNumber: singPerformanceSeq
    };
  }

  let impressionState: ImpressionState | null = null;
  let selectedImpressionPack: ImpressionPack = "All Casts";
  let impressionSceneSeq = 0;

  function getActiveImpressionPool(): ImpressionItem[] {
    if (selectedImpressionPack === "All Casts") return [...impressions];
    return impressions.filter(item => item.pack === selectedImpressionPack);
  }

  let impressionDeck: ImpressionItem[] = shuffleArray(getActiveImpressionPool(), randomInt);
  let directorTwistDeck: DirectorTwistItem[] = shuffleArray(DIRECTOR_TWISTS, randomInt);

  function resetImpressionIdle(): void {
    impressionState = {
      phase: "idle",
      performerId: null,
      currentCard: null,
      currentDirectorTwist: null,
      recastsLeft: 1,
      sceneNumber: impressionSceneSeq
    };
  }

  let kingSingleDeck = shuffleArray(
    kingDares.filter(d => d.players === 1),
    randomInt
  );
  let kingPairDeck = shuffleArray(
    kingDares.filter(d => d.players === 2),
    randomInt
  );

  function startKingsDeal(): void {
    if (players.length < MIN_KINGS_GAME_PLAYERS) {
      kingsState = null;
      kingDealAssignments = new Map();
      return;
    }

    const uncrowned = players.filter(p => !p.playedThisRound);
    const kingPool = uncrowned.length > 0 ? uncrowned : players;
    const chosenKing = kingPool[randomInt(kingPool.length)];
    const otherPlayers = players.filter(p => p.id !== chosenKing.id);
    const secretNums = shuffleArray(
      Array.from({ length: otherPlayers.length }, (_, i) => i + 1),
      randomInt
    );

    const assignments = new Map<string, { role: "king" | "number"; secretNumber: number | null }>();
    assignments.set(chosenKing.id, { role: "king", secretNumber: null });
    otherPlayers.forEach((p, idx) => {
      assignments.set(p.id, { role: "number", secretNumber: secretNums[idx] });
    });
    kingDealAssignments = assignments;
    kingDecreeSeq++;

    const slips: KingSlip[] = players.map((_, idx) => ({
      id: `slip-${kingDecreeSeq}-${idx + 1}`,
      slotNumber: idx + 1,
      drawnByPlayerId: null,
      role: null,
      secretNumber: null
    }));

    kingsState = {
      phase: "draw",
      slips,
      drawPlayerIndex: 0,
      currentDrawerId: players[0]?.id ?? null,
      peekingSlipId: null,
      kingPlayerId: null,
      calledNumbers: [],
      currentDareSpark: null,
      formattedDareSpark: null,
      decreeNumber: kingDecreeSeq
    };
  }

  function clearTransientTurn(): void {
    activePlayerId = null;
    activeAskerId = null;
    truthOrDareChoice = null;
    activeWildcard = null;
    wildcardState = null;
    activeCurse = null;
    wildcardNote = null;
    activeTurnWasDoom = false;
    doubleRemaining = 0;
    questionTotal = 1;
    penaltiesRemaining = 0;
    penaltyTotal = 1;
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

  const penaltyPoolDecks = new Map<string, PenaltyItem[]>();
  const spokenPenaltyPoolDecks = new Map<string, PenaltyItem[]>();

  function getPenaltyPoolKey(preferDoom: boolean): "mild" | "mild-bold" | "bold-doom" | "doom" {
    if (penaltySpice === "mild") return "mild";
    if (penaltySpice === "bold-doom") return preferDoom ? "doom" : "bold-doom";
    return preferDoom ? "doom" : "mild-bold";
  }

  function getPenaltiesForPool(
    poolKey: "mild" | "mild-bold" | "bold-doom" | "doom",
    spokenOnly = false
  ): PenaltyItem[] {
    const bySetting =
      playSetting === "remote"
        ? penalties.filter(p => p.remoteFriendly !== false)
        : [...penalties];
    const base = bySetting.length > 0 ? bySetting : [...penalties];
    const byType = spokenOnly ? base.filter(p => p.type === "spoken") : base;
    const matching = byType.filter(p => {
      const tier: PenaltyTier = p.tier ?? "mild";
      if (poolKey === "mild") return tier === "mild";
      if (poolKey === "doom") return tier === "doom";
      if (poolKey === "bold-doom") return tier === "bold" || tier === "doom";
      return tier === "mild" || tier === "bold";
    });
    return matching.length > 0 ? matching : byType;
  }

  function getActivePenaltyPoolCount(): number {
    if (penaltySpice === "mild") return getPenaltiesForPool("mild").length;
    if (penaltySpice === "bold-doom") return getPenaltiesForPool("bold-doom").length;
    return playSetting === "remote"
      ? penalties.filter(p => p.remoteFriendly !== false).length
      : penalties.length;
  }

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
      shields: 0,
      deflects: 0,
      stats: emptyPlayerStats()
    };
    players = [...players, player];
    if (gameMode === "kings-game") {
      clearTransientTurn();
      startKingsDeal();
    }
    return { ok: true, error: "", player };
  }

  function removePlayer(playerId: string): boolean {
    const before = players.length;
    players = players.filter(p => p.id !== playerId);
    if (
      activePlayerId === playerId ||
      activeAskerId === playerId ||
      pendingPassFromId === playerId ||
      (wildcardState && wildcardState.holderId === playerId)
    ) {
      clearTransientTurn();
    }
    if (lastTodPair && (lastTodPair.askerId === playerId || lastTodPair.answererId === playerId)) {
      lastTodPair = null;
    }
    if (
      lastCarrotPair &&
      (lastCarrotPair.blufferId === playerId || lastCarrotPair.swapperId === playerId)
    ) {
      lastCarrotPair = null;
    }
    if (gameMode === "kings-game") {
      clearTransientTurn();
      startKingsDeal();
    } else if (
      gameMode === "carrot-in-a-box" &&
      carrotState &&
      (carrotState.blufferId === playerId || carrotState.swapperId === playerId)
    ) {
      clearTransientTurn();
      resetCarrotIdle();
    } else if (gameMode === "sing-with-a-twist" && singState && singState.singerId === playerId) {
      clearTransientTurn();
      resetSingIdle();
    } else if (
      gameMode === "the-impressionalist" &&
      impressionState &&
      impressionState.performerId === playerId
    ) {
      clearTransientTurn();
      resetImpressionIdle();
    }
    return players.length !== before;
  }

  function setGameMode(mode: GameMode): boolean {
    if (!(GAME_MODES as readonly string[]).includes(mode)) return false;
    gameMode = mode;
    clearTransientTurn();
    if (mode === "kings-game") {
      startKingsDeal();
      carrotState = null;
      singState = null;
      impressionState = null;
    } else if (mode === "carrot-in-a-box") {
      kingsState = null;
      kingDealAssignments = new Map();
      resetCarrotIdle();
      singState = null;
      impressionState = null;
    } else if (mode === "sing-with-a-twist") {
      kingsState = null;
      kingDealAssignments = new Map();
      carrotState = null;
      resetSingIdle();
      impressionState = null;
    } else if (mode === "the-impressionalist") {
      kingsState = null;
      kingDealAssignments = new Map();
      carrotState = null;
      singState = null;
      resetImpressionIdle();
    } else {
      kingsState = null;
      kingDealAssignments = new Map();
      carrotState = null;
      singState = null;
      impressionState = null;
    }
    return true;
  }

  function pickKingSlip(slipId: string): { ok: boolean; slip: KingSlip | null } {
    if (gameMode !== "kings-game" || !kingsState || kingsState.phase !== "draw") {
      return { ok: false, slip: null };
    }
    if (kingsState.peekingSlipId) {
      return { ok: false, slip: null };
    }
    const drawer = players[kingsState.drawPlayerIndex];
    if (!drawer) return { ok: false, slip: null };
    const targetSlip = kingsState.slips.find(s => s.id === slipId && s.drawnByPlayerId === null);
    if (!targetSlip) return { ok: false, slip: null };

    const assigned = kingDealAssignments.get(drawer.id);
    if (!assigned) return { ok: false, slip: null };

    const updatedSlip: KingSlip = {
      ...targetSlip,
      drawnByPlayerId: drawer.id,
      role: assigned.role,
      secretNumber: assigned.secretNumber
    };

    kingsState = {
      ...kingsState,
      slips: kingsState.slips.map(s => (s.id === slipId ? updatedSlip : s)),
      peekingSlipId: slipId
    };
    return { ok: true, slip: updatedSlip };
  }

  function confirmKingSlipPeek(): { ok: boolean; phase: KingsGamePhase | null; king: Player | null } {
    if (gameMode !== "kings-game" || !kingsState || kingsState.phase !== "draw" || !kingsState.peekingSlipId) {
      return { ok: false, phase: kingsState?.phase ?? null, king: null };
    }

    const nextIdx = kingsState.drawPlayerIndex + 1;
    if (nextIdx >= players.length) {
      const kingSlip = kingsState.slips.find(s => s.role === "king") ?? null;
      const kingId = kingSlip?.drawnByPlayerId ?? null;
      const king = players.find(p => p.id === kingId) ?? null;
      kingsState = {
        ...kingsState,
        phase: "king-reveal",
        drawPlayerIndex: nextIdx,
        currentDrawerId: null,
        peekingSlipId: null,
        kingPlayerId: kingId
      };
      return { ok: true, phase: "king-reveal", king };
    }

    kingsState = {
      ...kingsState,
      drawPlayerIndex: nextIdx,
      currentDrawerId: players[nextIdx]?.id ?? null,
      peekingSlipId: null
    };
    return { ok: true, phase: "draw", king: null };
  }

  function enterKingDecree(): boolean {
    if (gameMode !== "kings-game" || !kingsState || kingsState.phase !== "king-reveal") {
      return false;
    }
    kingsState = {
      ...kingsState,
      phase: "decree",
      calledNumbers: [],
      currentDareSpark: null,
      formattedDareSpark: null
    };
    return true;
  }

  function toggleCalledNumber(secretNumber: number): boolean {
    if (gameMode !== "kings-game" || !kingsState || kingsState.phase !== "decree") return false;
    const maxNum = players.length - 1;
    if (!Number.isInteger(secretNumber) || secretNumber < 1 || secretNumber > maxNum) return false;

    const exists = kingsState.calledNumbers.includes(secretNumber);
    const nextNumbers = exists
      ? kingsState.calledNumbers.filter(n => n !== secretNumber)
      : [...kingsState.calledNumbers, secretNumber].sort((a, b) => a - b);

    kingsState = {
      ...kingsState,
      calledNumbers: nextNumbers,
      formattedDareSpark: formatKingDareText(kingsState.currentDareSpark, nextNumbers)
    };
    return true;
  }

  function drawKingDareSpark(): { dare: KingDareItem | null; formatted: string | null } {
    if (gameMode !== "kings-game" || !kingsState || kingsState.phase !== "decree") {
      return { dare: null, formatted: null };
    }
    const wantPair = kingsState.calledNumbers.length >= 2;
    const pairPool = kingDares.filter(d => d.players === 2);
    const singlePool = kingDares.filter(d => d.players === 1);

    let chosen: KingDareItem | null = null;
    if (wantPair && pairPool.length > 0) {
      if (kingPairDeck.length === 0) {
        kingPairDeck = shuffleArray(pairPool, randomInt);
      }
      chosen = kingPairDeck.pop() ?? null;
    } else if (singlePool.length > 0) {
      if (kingSingleDeck.length === 0) {
        kingSingleDeck = shuffleArray(singlePool, randomInt);
      }
      chosen = kingSingleDeck.pop() ?? null;
    }

    const formatted = formatKingDareText(chosen, kingsState.calledNumbers);
    kingsState = {
      ...kingsState,
      currentDareSpark: chosen,
      formattedDareSpark: formatted
    };
    return { dare: chosen, formatted };
  }

  function clearKingDareSpark(): void {
    if (!kingsState) return;
    kingsState = {
      ...kingsState,
      currentDareSpark: null,
      formattedDareSpark: null
    };
  }

  function revealCalledNumbers(): { ok: boolean; revealedPlayers: Array<{ number: number; player: Player }> } {
    if (
      gameMode !== "kings-game" ||
      !kingsState ||
      kingsState.phase !== "decree" ||
      kingsState.calledNumbers.length === 0
    ) {
      return { ok: false, revealedPlayers: [] };
    }

    const revealedPlayers: Array<{ number: number; player: Player }> = [];
    for (const num of kingsState.calledNumbers) {
      const slip = kingsState.slips.find(s => s.secretNumber === num);
      const holder = slip?.drawnByPlayerId
        ? players.find(p => p.id === slip.drawnByPlayerId) ?? null
        : null;
      if (holder) {
        revealedPlayers.push({ number: num, player: holder });
      }
    }

    activePlayerId = revealedPlayers[0]?.player.id ?? null;
    kingsState = {
      ...kingsState,
      phase: "act"
    };
    return { ok: true, revealedPlayers };
  }

  function chooseTruthOrDare(choice: TruthOrDareChoice): boolean {
    if (gameMode !== "truth-or-dare" || !activePlayerId || !activeAskerId) return false;
    if (choice !== "truth" && choice !== "dare") return false;
    truthOrDareChoice = choice;
    currentPenalty = null;
    return true;
  }

  function openCarrotPeek(): boolean {
    if (gameMode !== "carrot-in-a-box" || !carrotState || carrotState.phase !== "peek-guard") {
      return false;
    }
    carrotState = {
      ...carrotState,
      phase: "peek-open"
    };
    return true;
  }

  function closeCarrotPeek(): boolean {
    if (gameMode !== "carrot-in-a-box" || !carrotState || carrotState.phase !== "peek-open") {
      return false;
    }
    carrotState = {
      ...carrotState,
      phase: "bluff"
    };
    return true;
  }

  function drawCarrotBluffSpark(roleFilter?: "bluffer" | "swapper"): CarrotBluffItem | null {
    if (gameMode !== "carrot-in-a-box" || !carrotState || carrotState.phase !== "bluff") {
      return null;
    }
    const matchingPool = roleFilter
      ? carrotBluffs.filter(item => item.role === roleFilter)
      : carrotBluffs;
    if (matchingPool.length === 0) return null;

    if (roleFilter) {
      let idx = carrotBluffDeck.findIndex(item => item.role === roleFilter);
      if (idx === -1) {
        carrotBluffDeck = shuffleArray(carrotBluffs, randomInt);
        idx = carrotBluffDeck.findIndex(item => item.role === roleFilter);
      }
      const chosen = idx >= 0 ? carrotBluffDeck.splice(idx, 1)[0] : null;
      carrotState = { ...carrotState, currentBluffSpark: chosen };
      return chosen;
    }

    if (carrotBluffDeck.length === 0) {
      carrotBluffDeck = shuffleArray(carrotBluffs, randomInt);
    }
    const chosen = carrotBluffDeck.pop() ?? null;
    carrotState = { ...carrotState, currentBluffSpark: chosen };
    return chosen;
  }

  function clearCarrotBluffSpark(): void {
    if (!carrotState) return;
    carrotState = { ...carrotState, currentBluffSpark: null };
  }

  function setCarrotTimerSeconds(seconds: CarrotTimerSeconds): CarrotTimerSeconds {
    if (seconds === 15 || seconds === 30 || seconds === 60) {
      carrotTimerSeconds = seconds;
    }
    return carrotTimerSeconds;
  }

  function toggleCarrotSwap(): { ok: boolean; boxesSwapped: boolean; swapCount: number } {
    if (gameMode !== "carrot-in-a-box" || !carrotState || carrotState.phase !== "bluff") {
      return {
        ok: false,
        boxesSwapped: carrotState?.boxesSwapped ?? false,
        swapCount: carrotState?.swapCount ?? 0
      };
    }
    const nextSwapped = !carrotState.boxesSwapped;
    const nextCount = carrotState.swapCount + 1;
    carrotState = {
      ...carrotState,
      boxesSwapped: nextSwapped,
      swapCount: nextCount
    };
    return { ok: true, boxesSwapped: nextSwapped, swapCount: nextCount };
  }

  function lockCarrotBoxes(): { ok: boolean; swapped: boolean } {
    if (
      gameMode !== "carrot-in-a-box" ||
      !carrotState ||
      carrotState.phase !== "bluff" ||
      !carrotState.carrotInitialBox
    ) {
      return { ok: false, swapped: false };
    }
    const swapped = carrotState.boxesSwapped;
    const initial = carrotState.carrotInitialBox;
    const finalHolder: CarrotBoxOwner = swapped
      ? initial === "bluffer"
        ? "swapper"
        : "bluffer"
      : initial;

    carrotState = {
      ...carrotState,
      phase: "unbox",
      swapperChoseSwap: swapped,
      finalCarrotHolder: finalHolder,
      openedBoxes: { bluffer: false, swapper: false },
      currentBluffSpark: null
    };
    return { ok: true, swapped };
  }

  function finalizeCarrotReveal(): {
    ok: boolean;
    finalCarrotHolder: CarrotBoxOwner | null;
    winner: Player | null;
    loser: Player | null;
    blufferWon: boolean;
  } {
    if (
      !carrotState ||
      !carrotState.finalCarrotHolder ||
      !carrotState.blufferId ||
      !carrotState.swapperId
    ) {
      return { ok: false, finalCarrotHolder: null, winner: null, loser: null, blufferWon: false };
    }

    const finalHolder = carrotState.finalCarrotHolder;
    const swapped = Boolean(carrotState.swapperChoseSwap);
    const winnerId = finalHolder === "bluffer" ? carrotState.blufferId : carrotState.swapperId;
    const loserId = finalHolder === "bluffer" ? carrotState.swapperId : carrotState.blufferId;
    const blufferWon = finalHolder === "bluffer";

    turnStats.carrotDuels++;
    if (swapped) turnStats.carrotSwaps++;
    if (blufferWon) turnStats.successfulBluffs++;

    players = players.map(p => {
      if (p.id === winnerId) {
        const nextStreak = p.stats.currentStreak + 1;
        return {
          ...p,
          stats: {
            ...p.stats,
            carrotWins: p.stats.carrotWins + 1,
            successfulBluffs: p.stats.successfulBluffs + (blufferWon ? 1 : 0),
            successfulReads: p.stats.successfulReads + (!blufferWon ? 1 : 0),
            currentStreak: nextStreak,
            bestStreak: Math.max(p.stats.bestStreak, nextStreak)
          }
        };
      }
      if (p.id === loserId) {
        return {
          ...p,
          stats: {
            ...p.stats,
            currentStreak: 0
          }
        };
      }
      return p;
    });

    carrotState = {
      ...carrotState,
      phase: "reveal",
      openedBoxes: { bluffer: true, swapper: true },
      winnerId,
      loserId,
      currentBluffSpark: null
    };

    return {
      ok: true,
      finalCarrotHolder: finalHolder,
      winner: players.find(p => p.id === winnerId) ?? null,
      loser: players.find(p => p.id === loserId) ?? null,
      blufferWon
    };
  }

  function openCarrotBox(owner: CarrotBoxOwner): {
    ok: boolean;
    boxHadCarrot: boolean;
    bothOpened: boolean;
    winner: Player | null;
    loser: Player | null;
    blufferWon: boolean;
  } {
    if (
      gameMode !== "carrot-in-a-box" ||
      !carrotState ||
      carrotState.phase !== "unbox" ||
      !carrotState.finalCarrotHolder ||
      carrotState.openedBoxes[owner]
    ) {
      return {
        ok: false,
        boxHadCarrot: false,
        bothOpened: false,
        winner: null,
        loser: null,
        blufferWon: false
      };
    }

    const nextOpened = {
      ...carrotState.openedBoxes,
      [owner]: true
    };
    const boxHadCarrot = carrotState.finalCarrotHolder === owner;

    carrotState = {
      ...carrotState,
      openedBoxes: nextOpened
    };

    if (nextOpened.bluffer && nextOpened.swapper) {
      const finalized = finalizeCarrotReveal();
      return {
        ok: finalized.ok,
        boxHadCarrot,
        bothOpened: true,
        winner: finalized.winner,
        loser: finalized.loser,
        blufferWon: finalized.blufferWon
      };
    }

    return {
      ok: true,
      boxHadCarrot,
      bothOpened: false,
      winner: null,
      loser: null,
      blufferWon: false
    };
  }

  function openAllCarrotBoxes(): {
    ok: boolean;
    finalCarrotHolder: CarrotBoxOwner | null;
    winner: Player | null;
    loser: Player | null;
    blufferWon: boolean;
  } {
    if (gameMode !== "carrot-in-a-box" || !carrotState || carrotState.phase !== "unbox") {
      return { ok: false, finalCarrotHolder: null, winner: null, loser: null, blufferWon: false };
    }
    return finalizeCarrotReveal();
  }

  function setSingVibe(vibe: SingVibe): boolean {
    if (!(SING_VIBES as readonly string[]).includes(vibe)) return false;
    selectedSingVibe = vibe;
    singSongDeck = shuffleArray(getActiveSongPool(), randomInt);
    return true;
  }

  function addCustomSong(
    rawTitle: string,
    rawArtist = "",
    rawYoutubeInput = ""
  ): { ok: boolean; error: string; song: SingSongItem | null } {
    const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
    const artist = typeof rawArtist === "string" ? rawArtist.trim().slice(0, 32) : "";
    const youtubeRaw = typeof rawYoutubeInput === "string" ? rawYoutubeInput.trim() : "";
    if (customSongs.length >= MAX_CUSTOM_SONGS) {
      return {
        ok: false,
        error: `Maximum of ${MAX_CUSTOM_SONGS} custom songs reached.`,
        song: null
      };
    }
    if (!title) {
      return { ok: false, error: "Enter a song title before adding.", song: null };
    }
    if (title.length > MAX_SONG_TITLE_LENGTH) {
      return {
        ok: false,
        error: `Keep song titles to ${MAX_SONG_TITLE_LENGTH} characters or fewer.`,
        song: null
      };
    }
    const lower = title.toLowerCase();
    if (customSongs.some(s => s.title.toLowerCase() === lower)) {
      return { ok: false, error: `"${title}" is already in your custom song list.`, song: null };
    }
    let youtubeId: string | undefined;
    if (youtubeRaw) {
      const parsedId = extractYoutubeVideoId(youtubeRaw);
      if (!parsedId) {
        return {
          ok: false,
          error: "Paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...) or leave blank.",
          song: null
        };
      }
      youtubeId = parsedId;
    }
    const song: SingSongItem = {
      id: `custom-song-${customSongSeq++}`,
      title,
      artist: artist || "House Pick",
      vibe: "Custom",
      era: "Custom",
      ...(youtubeId ? { youtubeId } : {})
    };
    customSongs = [...customSongs, song];
    singSongDeck = shuffleArray(getActiveSongPool(), randomInt);
    return { ok: true, error: "", song };
  }

  function setCurrentSingYoutubeId(rawYoutubeInput: string): {
    ok: boolean;
    error: string;
    youtubeId: string | null;
  } {
    if (
      gameMode !== "sing-with-a-twist" ||
      !singState ||
      singState.phase !== "perform" ||
      !singState.currentSong
    ) {
      return { ok: false, error: "Roll a song first before linking a karaoke video.", youtubeId: null };
    }
    const parsedId = extractYoutubeVideoId(rawYoutubeInput);
    if (!parsedId) {
      return {
        ok: false,
        error: "Paste a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...) or 11-char ID.",
        youtubeId: null
      };
    }
    const updatedSong: SingSongItem = {
      ...singState.currentSong,
      youtubeId: parsedId
    };
    singState = {
      ...singState,
      currentSong: updatedSong
    };
    if (updatedSong.vibe === "Custom") {
      customSongs = customSongs.map(s => (s.id === updatedSong.id ? { ...s, youtubeId: parsedId } : s));
      singSongDeck = singSongDeck.map(s => (s.id === updatedSong.id ? { ...s, youtubeId: parsedId } : s));
    }
    return { ok: true, error: "", youtubeId: parsedId };
  }

  function removeCustomSong(songId: string): boolean {
    const before = customSongs.length;
    customSongs = customSongs.filter(s => s.id !== songId);
    if (customSongs.length !== before) {
      singSongDeck = shuffleArray(getActiveSongPool(), randomInt);
      return true;
    }
    return false;
  }

  function drawSingSong(excludeSongId?: string | null): SingSongItem | null {
    const pool = getActiveSongPool();
    if (pool.length === 0) return null;
    if (singSongDeck.length === 0) {
      singSongDeck = shuffleArray(pool, randomInt);
    }
    let next = singSongDeck.pop() ?? null;
    if (excludeSongId && next && next.id === excludeSongId && pool.length > 1) {
      if (singSongDeck.length === 0) {
        singSongDeck = shuffleArray(pool, randomInt);
      }
      const alt = singSongDeck.pop() ?? null;
      singSongDeck.unshift(next);
      next = alt;
    }
    return next;
  }

  function drawSingTwist(): SingTwistItem | null {
    if (singTwists.length === 0) return null;
    if (singTwistDeck.length === 0) {
      singTwistDeck = shuffleArray(singTwists, randomInt);
    }
    return singTwistDeck.pop() ?? null;
  }

  function pullSingSlotLever(): {
    ok: boolean;
    song: SingSongItem | null;
    twist: SingTwistItem | null;
    rollNonce: number;
  } {
    if (gameMode !== "sing-with-a-twist" || !singState || singState.phase !== "ready-to-pull") {
      return { ok: false, song: null, twist: null, rollNonce: singState?.rollNonce ?? 0 };
    }
    const song = drawSingSong(null);
    const twist = drawSingTwist();
    if (!song || !twist) {
      return { ok: false, song: null, twist: null, rollNonce: singState.rollNonce };
    }
    const nextNonce = singState.rollNonce + 1;
    singState = {
      ...singState,
      phase: "rolling",
      currentSong: song,
      currentTwist: twist,
      rollNonce: nextNonce,
      lastRollScope: "both"
    };
    return { ok: true, song, twist, rollNonce: nextNonce };
  }

  function rerollSingSong(): {
    ok: boolean;
    song: SingSongItem | null;
    rollNonce: number;
  } {
    if (
      gameMode !== "sing-with-a-twist" ||
      !singState ||
      singState.phase !== "perform" ||
      singState.songRerollsLeft <= 0
    ) {
      return { ok: false, song: null, rollNonce: singState?.rollNonce ?? 0 };
    }
    const nextSong = drawSingSong(singState.currentSong?.id ?? null);
    if (!nextSong) {
      return { ok: false, song: null, rollNonce: singState.rollNonce };
    }
    turnStats.songRerollsUsed++;
    const nextNonce = singState.rollNonce + 1;
    singState = {
      ...singState,
      phase: "rolling",
      currentSong: nextSong,
      songRerollsLeft: singState.songRerollsLeft - 1,
      rollNonce: nextNonce,
      lastRollScope: "song-only"
    };
    return { ok: true, song: nextSong, rollNonce: nextNonce };
  }

  function finishSingSlotRoll(): boolean {
    if (gameMode !== "sing-with-a-twist" || !singState || singState.phase !== "rolling") {
      return false;
    }
    singState = {
      ...singState,
      phase: "perform"
    };
    return true;
  }

  function setImpressionPack(pack: ImpressionPack): boolean {
    if (!(IMPRESSION_PACKS as readonly string[]).includes(pack)) return false;
    selectedImpressionPack = pack;
    impressionDeck = shuffleArray(getActiveImpressionPool(), randomInt);
    return true;
  }

  function drawImpressionCard(excludeId?: string | null): ImpressionItem | null {
    const pool = getActiveImpressionPool();
    if (pool.length === 0) return null;
    if (impressionDeck.length === 0) {
      impressionDeck = shuffleArray(pool, randomInt);
    }
    let next = impressionDeck.pop() ?? null;
    if (excludeId && next && next.id === excludeId && pool.length > 1) {
      if (impressionDeck.length === 0) {
        impressionDeck = shuffleArray(pool, randomInt);
      }
      const alt = impressionDeck.pop() ?? null;
      impressionDeck.unshift(next);
      next = alt;
    }
    return next;
  }

  function snapClapperboard(): { ok: boolean; card: ImpressionItem | null } {
    if (gameMode !== "the-impressionalist" || !impressionState || impressionState.phase !== "clapper") {
      return { ok: false, card: null };
    }
    const card = drawImpressionCard(null);
    if (!card) return { ok: false, card: null };
    impressionState = {
      ...impressionState,
      phase: "perform",
      currentCard: card,
      currentDirectorTwist: null
    };
    return { ok: true, card };
  }

  function recastImpression(): { ok: boolean; card: ImpressionItem | null } {
    if (
      gameMode !== "the-impressionalist" ||
      !impressionState ||
      impressionState.phase !== "perform" ||
      impressionState.recastsLeft <= 0
    ) {
      return { ok: false, card: null };
    }
    const nextCard = drawImpressionCard(impressionState.currentCard?.id ?? null);
    if (!nextCard) return { ok: false, card: null };
    turnStats.impressionRecastsUsed++;
    impressionState = {
      ...impressionState,
      currentCard: nextCard,
      currentDirectorTwist: null,
      recastsLeft: impressionState.recastsLeft - 1
    };
    return { ok: true, card: nextCard };
  }

  function drawDirectorTwist(): DirectorTwistItem | null {
    if (gameMode !== "the-impressionalist" || !impressionState || impressionState.phase !== "perform") {
      return null;
    }
    if (directorTwistDeck.length === 0) {
      directorTwistDeck = shuffleArray(DIRECTOR_TWISTS, randomInt);
    }
    let next = directorTwistDeck.pop() ?? null;
    const currentId = impressionState.currentDirectorTwist?.id;
    if (currentId && next && next.id === currentId && DIRECTOR_TWISTS.length > 1) {
      if (directorTwistDeck.length === 0) {
        directorTwistDeck = shuffleArray(DIRECTOR_TWISTS, randomInt);
      }
      const alt = directorTwistDeck.pop() ?? null;
      directorTwistDeck.unshift(next);
      next = alt;
    }
    impressionState = {
      ...impressionState,
      currentDirectorTwist: next
    };
    return next;
  }

  function clearDirectorTwist(): void {
    if (!impressionState) return;
    impressionState = {
      ...impressionState,
      currentDirectorTwist: null
    };
  }

  function getMinPlayersRequired(): number {
    return gameMode === "kings-game" ? MIN_KINGS_GAME_PLAYERS : MIN_PLAYERS;
  }

  function canStart(): boolean {
    return players.length >= getMinPlayersRequired() && players.length <= MAX_PLAYERS;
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

  function setPenaltySpice(spice: PenaltySpice): PenaltySpice {
    if ((PENALTY_SPICES as readonly string[]).includes(spice)) {
      penaltySpice = spice;
    }
    return penaltySpice;
  }

  function setPlaySetting(setting: PlaySetting): PlaySetting {
    if ((PLAY_SETTINGS as readonly string[]).includes(setting)) {
      playSetting = setting;
    }
    return playSetting;
  }

  function setFunModes(patch: Partial<FunModesConfig>): FunModesConfig {
    const nextTimerSeconds = patch.timerSeconds === 60 ? 60 : patch.timerSeconds === 30 ? 30 : funModes.timerSeconds;
    const nextIntensity: WildcardIntensity =
      patch.wildcardIntensity === "chaos"
        ? "chaos"
        : patch.wildcardIntensity === "standard"
          ? "standard"
          : funModes.wildcardIntensity;
    funModes = {
      wildcards: typeof patch.wildcards === "boolean" ? patch.wildcards : funModes.wildcards,
      wildcardIntensity: nextIntensity,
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
    const eligible =
      playSetting === "remote"
        ? challenges.filter(c => c.remoteFriendly !== false)
        : [...challenges];
    const source = eligible.length > 0 ? eligible : [...challenges];
    let item: ChallengeItem | null = null;
    for (let tries = 0; tries < 2; tries++) {
      if (challengeDeck.length === 0) {
        challengeDeck = shuffleArray(source, randomInt);
      }
      while (challengeDeck.length > 0) {
        const candidate = challengeDeck.pop()!;
        if (playSetting !== "remote" || candidate.remoteFriendly !== false) {
          item = candidate;
          break;
        }
      }
      if (item) break;
    }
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

  function usePowerDeflect(targetPlayerId: string): {
    ok: boolean;
    fromPlayer: Player | null;
    targetPlayer: Player | null;
  } {
    if (
      gameMode !== "question-deck" ||
      !activePlayerId ||
      (!currentQuestion && !currentChallenge) ||
      currentPenalty ||
      awaitingVote
    ) {
      return { ok: false, fromPlayer: null, targetPlayer: null };
    }
    const holder = players.find(p => p.id === activePlayerId) ?? null;
    const target = players.find(p => p.id === targetPlayerId) ?? null;
    if (!holder || holder.deflects <= 0 || !target || target.id === holder.id) {
      return { ok: false, fromPlayer: holder, targetPlayer: target };
    }
    players = players.map(p =>
      p.id === holder.id
        ? {
            ...p,
            playedThisRound: true,
            deflects: Math.max(0, p.deflects - 1),
            stats: {
              ...p.stats,
              deflectsUsed: p.stats.deflectsUsed + 1
            }
          }
        : p
    );
    activePlayerId = target.id;
    wildcardNote = `Power Deflect! ${holder.name} bounced this card onto ${target.name}.`;
    const updatedHolder = players.find(p => p.id === holder.id) ?? holder;
    return { ok: true, fromPlayer: updatedHolder, targetPlayer: target };
  }

  function flipWildcardCard(): { ok: boolean; card: WildcardCardItem | null; canUseShield: boolean } {
    if (gameMode !== "question-deck" || !wildcardState || wildcardState.phase !== "sealed") {
      return { ok: false, card: null, canUseShield: false };
    }
    const holder = players.find(p => p.id === wildcardState!.holderId) ?? null;
    const card = wildcardState.card;
    wildcardState = {
      ...wildcardState,
      phase: "revealed"
    };
    const canUseShield = Boolean(holder && holder.shields > 0 && isHarmfulWildcard(card));
    return { ok: true, card, canUseShield };
  }

  function useShieldOnWildcard(): { ok: boolean; blockedPlayer: Player | null; turnResult: TurnCompletionResult | null } {
    const targetId =
      wildcardState && wildcardState.phase === "revealed"
        ? wildcardState.holderId
        : activePlayerId;
    if (!targetId) {
      return { ok: false, blockedPlayer: null, turnResult: null };
    }
    const target = players.find(p => p.id === targetId) ?? null;
    if (!target || target.shields <= 0) {
      return { ok: false, blockedPlayer: null, turnResult: null };
    }
    const wasDoom = Boolean(activeTurnWasDoom || wildcardState?.card.tier === "doom");
    const wasWildcard = Boolean(wildcardState);
    players = players.map(p => {
      if (p.id !== target.id) return p;
      const nextStreak = p.stats.currentStreak + 1;
      return {
        ...p,
        playedThisRound: true,
        shields: Math.max(0, p.shields - 1),
        stats: {
          ...p.stats,
          shieldsUsed: p.stats.shieldsUsed + 1,
          wildcardsPlayed: p.stats.wildcardsPlayed + (wasWildcard ? 1 : 0),
          doomsSurvived: p.stats.doomsSurvived + (wasDoom ? 1 : 0),
          currentStreak: nextStreak,
          bestStreak: Math.max(p.stats.bestStreak, nextStreak)
        }
      };
    });

    turnStats.answered++;
    clearTransientTurn();

    const roundComplete = players.length >= MIN_PLAYERS && players.every(p => p.playedThisRound);
    const badges = roundComplete && funModes.badges ? computeRoundBadges(players, gameMode) : [];
    const blockedPlayer = players.find(p => p.id === target.id) ?? null;

    return {
      ok: true,
      blockedPlayer,
      turnResult: {
        roundNumber,
        roundComplete,
        playedCount: players.filter(p => p.playedThisRound).length,
        totalPlayers: players.length,
        turnStats: { ...turnStats },
        badges
      }
    };
  }

  function resolveWildcardCard(choice: "penalty" | "questions" = "penalty"): {
    ok: boolean;
    action: "completed" | "victim-pick" | "question" | "penalty" | "none";
    target?: Player | null;
    draw?: DrawQuestionResult;
    penaltyDraw?: DrawPenaltyResult;
    turnResult?: TurnCompletionResult;
  } {
    if (gameMode !== "question-deck" || !wildcardState || wildcardState.phase !== "revealed") {
      return { ok: false, action: "none" };
    }

    const card = wildcardState.card;
    const holder = players.find(p => p.id === wildcardState!.holderId) ?? players[0] ?? null;
    if (!holder) return { ok: false, action: "none" };

    // Credit wildcard play (and Jackpot hit) immediately
    players = players.map(p =>
      p.id === holder.id
        ? {
            ...p,
            stats: {
              ...p.stats,
              wildcardsPlayed: p.stats.wildcardsPlayed + 1,
              jackpotsHit: p.stats.jackpotsHit + (card.tier === "jackpot" ? 1 : 0)
            }
          }
        : p
    );

    activeTurnWasDoom = card.tier === "doom";

    if (card.mechanic === "jackpot-double-shield") {
      players = players.map(p =>
        p.id === holder.id ? { ...p, shields: p.shields + 2 } : p
      );
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (card.mechanic === "jackpot-crown-streak") {
      // +2 streak total (+1 bonus here + +1 from completeTurn) plus +1 carry-over Power Deflect
      players = players.map(p => {
        if (p.id !== holder.id) return p;
        const boosted = p.stats.currentStreak + 1;
        return {
          ...p,
          deflects: p.deflects + 1,
          stats: {
            ...p.stats,
            currentStreak: boosted,
            bestStreak: Math.max(p.stats.bestStreak, boosted)
          }
        };
      });
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (card.mechanic === "jackpot-shield-boost") {
      players = players.map(p =>
        p.id === holder.id
          ? { ...p, shields: p.shields + 1, deflects: p.deflects + 1 }
          : p
      );
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (card.mechanic === "jackpot-steal-shield") {
      const shieldedRivals = players.filter(p => p.id !== holder.id && p.shields > 0);
      if (shieldedRivals.length > 0) {
        pendingPassFromId = holder.id;
        activePlayerId = null;
        wildcardState = { ...wildcardState, phase: "victim-pick" };
        return { ok: true, action: "victim-pick", target: null };
      }
      // House Shield fallback so the Jackpot card is never a dud
      players = players.map(p =>
        p.id === holder.id ? { ...p, shields: p.shields + 1 } : p
      );
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (card.mechanic === "jackpot-tribute") {
      // Holder stays safe, banks +1 Golden Shield, and sends a chosen rival into Hot Seat
      players = players.map(p =>
        p.id === holder.id ? { ...p, playedThisRound: true, shields: p.shields + 1 } : p
      );
      pendingPassFromId = holder.id;
      activePlayerId = null;
      wildcardState = { ...wildcardState, phase: "victim-pick" };
      return { ok: true, action: "victim-pick", target: null };
    }

    if (card.mechanic === "grant-shield") {
      players = players.map(p =>
        p.id === holder.id ? { ...p, shields: p.shields + 1 } : p
      );
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (card.mechanic === "skip-safe") {
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const turnResult = completeTurn("answered");
      return { ok: true, action: "completed", target: holder, turnResult };
    }

    if (
      card.mechanic === "dealers-choice" ||
      card.mechanic === "pass-to-friend" ||
      card.mechanic === "doom-roulette"
    ) {
      pendingPassFromId = holder.id;
      activePlayerId = null;
      wildcardState = { ...wildcardState, phase: "victim-pick" };
      return { ok: true, action: "victim-pick", target: null };
    }

    if (card.mechanic === "draw-two" || card.mechanic === "draw-four") {
      const count = card.mechanic === "draw-four" ? 4 : 2;
      activeWildcard = "double-question";
      questionTotal = count;
      doubleRemaining = count - 1;
      activePlayerId = holder.id;
      wildcardNote = `${card.title} (${card.indexCode})!`;
      wildcardState = { ...wildcardState, phase: "resolved" };
      if (card.forceLevel) selectedLevel = card.forceLevel;
      const draw = drawQuestion();
      return { ok: true, action: "question", target: holder, draw };
    }

    if (card.mechanic === "reverse-neighbor") {
      const idx = players.findIndex(p => p.id === holder.id);
      const neighbor = players[(idx + 1) % players.length] ?? holder;
      activePlayerId = neighbor.id;
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = `UNO Reverse! Bounced from ${holder.name} to ${neighbor.name}.`;
      wildcardState = { ...wildcardState, phase: "resolved", targetId: neighbor.id };
      const draw = drawQuestion();
      return { ok: true, action: "question", target: neighbor, draw };
    }

    if (card.mechanic === "group-all-in") {
      activeWildcard = "group-question";
      activePlayerId = null;
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = `${card.title}: Everyone at the table answers!`;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const draw = drawQuestion();
      return { ok: true, action: "question", target: null, draw };
    }

    if (card.mechanic === "swap-level") {
      const nextIdx = (LEVELS.indexOf(selectedLevel) + 1) % LEVELS.length;
      selectedLevel = card.forceLevel ?? LEVELS[nextIdx];
      activeWildcard = "swap-level";
      activePlayerId = holder.id;
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = `Wild Level Shift -> ${selectedLevel}!`;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const draw = drawQuestion();
      return { ok: true, action: "question", target: holder, draw };
    }

    if (card.mechanic === "curse-question") {
      if (card.forceLevel) selectedLevel = card.forceLevel;
      activeCurse = card;
      activePlayerId = holder.id;
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = null;
      wildcardState = { ...wildcardState, phase: "resolved" };
      const draw = drawQuestion();
      return { ok: true, action: "question", target: holder, draw };
    }

    if (card.mechanic === "doom-penalty") {
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      if (penaltiesEnabled && penalties.length > 0) {
        penaltyTotal = 1;
        penaltiesRemaining = 0;
        wildcardNote = `${card.title}: Immediate House Forfeit!`;
        const penaltyDraw = drawPenalty({ preferDoom: true });
        return { ok: true, action: "penalty", target: holder, penaltyDraw };
      }
      selectedLevel = "Deep Dive";
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = `${card.title} (Penalties Off -> Deep Dive!)`;
      const draw = drawQuestion();
      return { ok: true, action: "question", target: holder, draw };
    }

    if (card.mechanic === "doom-double") {
      activePlayerId = holder.id;
      wildcardState = { ...wildcardState, phase: "resolved" };
      if (choice === "questions" || !penaltiesEnabled || penalties.length === 0) {
        selectedLevel = "Deep Dive";
        activeWildcard = "double-question";
        questionTotal = 2;
        doubleRemaining = 1;
        wildcardNote = `${card.title}: Survive 2 Deep Dive prompts to escape!`;
        const draw = drawQuestion();
        return { ok: true, action: "question", target: holder, draw };
      }
      penaltyTotal = 2;
      penaltiesRemaining = 1;
      wildcardNote = `${card.title}: Complete 2 consecutive forfeits!`;
      const penaltyDraw = drawPenalty({ preferDoom: true });
      return { ok: true, action: "penalty", target: holder, penaltyDraw };
    }

    // doom-bankrupt: resets streak to 0 + forces a Deep Dive prompt
    players = players.map(p =>
      p.id === holder.id
        ? { ...p, stats: { ...p.stats, currentStreak: 0 } }
        : p
    );
    selectedLevel = "Deep Dive";
    activeCurse = card;
    activePlayerId = holder.id;
    questionTotal = 1;
    doubleRemaining = 0;
    wildcardNote = `${card.title}: Streak reset to 0!`;
    wildcardState = { ...wildcardState, phase: "resolved" };
    const draw = drawQuestion();
    return { ok: true, action: "question", target: holder, draw };
  }

  function assignWildcardVictim(targetPlayerId: string): {
    ok: boolean;
    action: "question" | "penalty" | "completed" | "none";
    winner: Player | null;
    draw?: DrawQuestionResult;
    penaltyDraw?: DrawPenaltyResult;
    turnResult?: TurnCompletionResult;
  } {
    const target = players.find(p => p.id === targetPlayerId) ?? null;
    if (!target || !wildcardState || wildcardState.phase !== "victim-pick") {
      return { ok: false, action: "none", winner: null };
    }
    const card = wildcardState.card;
    const holder = players.find(p => p.id === wildcardState!.holderId) ?? null;
    pendingPassFromId = null;
    wildcardState = {
      ...wildcardState,
      phase: "resolved",
      targetId: target.id
    };

    if (card.mechanic === "jackpot-steal-shield" && holder) {
      const canSteal = target.id !== holder.id && target.shields > 0;
      players = players.map(p => {
        if (canSteal && p.id === target.id) {
          return { ...p, shields: Math.max(0, p.shields - 1) };
        }
        if (p.id === holder.id) {
          return { ...p, shields: p.shields + 1 };
        }
        return p;
      });
      activePlayerId = holder.id;
      const turnResult = completeTurn("answered");
      const updatedHolder = players.find(p => p.id === holder.id) ?? holder;
      return { ok: true, action: "completed", winner: updatedHolder, turnResult };
    }

    activePlayerId = target.id;

    if (card.mechanic === "jackpot-tribute") {
      selectedLevel = card.forceLevel ?? "Hot Seat";
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = holder
        ? `${card.title}: ${holder.name} pocketed +1 Shield and sent ${target.name} into Hot Seat!`
        : `${card.title}: Hot Seat!`;
      const draw = drawQuestion();
      return { ok: true, action: "question", winner: target, draw };
    }

    if (card.mechanic === "doom-roulette") {
      activeTurnWasDoom = true;
      if (penaltiesEnabled && penalties.length > 0) {
        penaltyTotal = 1;
        penaltiesRemaining = 0;
        wildcardNote = holder
          ? `${card.title}: ${holder.name} targeted ${target.name}!`
          : `${card.title}: Doom forfeit!`;
        const penaltyDraw = drawPenalty({ preferDoom: true });
        return { ok: true, action: "penalty", winner: target, penaltyDraw };
      }
      selectedLevel = "Deep Dive";
      questionTotal = 1;
      doubleRemaining = 0;
      wildcardNote = holder
        ? `${card.title}: ${holder.name} targeted ${target.name} (Deep Dive)!`
        : `${card.title}: Deep Dive!`;
      const draw = drawQuestion();
      return { ok: true, action: "question", winner: target, draw };
    }

    if (card.forceLevel) {
      selectedLevel = card.forceLevel;
    }
    questionTotal = 1;
    doubleRemaining = 0;
    wildcardNote = holder
      ? `${card.title}: ${holder.name} picked ${target.name}!`
      : card.title;
    const draw = drawQuestion();
    return { ok: true, action: "question", winner: target, draw };
  }

  function advanceMultiPenalty(): { hasMore: boolean; penaltyDraw: DrawPenaltyResult | null } {
    if (penaltiesRemaining <= 0) {
      return { hasMore: false, penaltyDraw: null };
    }
    penaltiesRemaining--;
    turnStats.penaltiesTaken++;
    if (activePlayerId) {
      players = players.map(p =>
        p.id === activePlayerId
          ? {
              ...p,
              stats: {
                ...p.stats,
                penaltiesTaken: p.stats.penaltiesTaken + 1
              }
            }
          : p
      );
    }
    const penaltyDraw = drawPenalty({ preferDoom: activeTurnWasDoom });
    return { hasMore: true, penaltyDraw };
  }

  function spinWheel(): SpinResult {
    if (!canStart()) {
      return { ok: false, error: `Add at least ${getMinPlayersRequired()} players to spin.` };
    }

    if (gameMode === "kings-game") {
      if (!kingsState || kingsState.phase !== "decree") {
        return { ok: false, error: "Finish drawing roles and enter the King's Decree before spinning." };
      }
      const subjectCount = players.length - 1;
      const slices = buildSecretNumberSlices(subjectCount);
      const unselected = slices.filter(
        s => typeof s.secretNumber === "number" && !kingsState!.calledNumbers.includes(s.secretNumber)
      );
      const pool = unselected.length > 0 ? unselected : slices;
      const pickedSlice = pool[randomInt(pool.length)];
      const winnerSliceIndex = slices.findIndex(s => s.id === pickedSlice.id);
      const pickedNumber = pickedSlice.secretNumber ?? winnerSliceIndex + 1;

      const sliceAngle = 360 / slices.length;
      const jitterPct = (randomInt(41) - 20) / 100;
      const targetSliceAngle = (winnerSliceIndex + 0.5 + jitterPct) * sliceAngle;
      const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = (6 + randomInt(3)) * 360;
      wheelRotation += fullSpins + deltaMod;

      const nextNumbers = kingsState.calledNumbers.includes(pickedNumber)
        ? kingsState.calledNumbers
        : [...kingsState.calledNumbers, pickedNumber].sort((a, b) => a - b);

      kingsState = {
        ...kingsState,
        calledNumbers: nextNumbers,
        formattedDareSpark: formatKingDareText(kingsState.currentDareSpark, nextNumbers)
      };

      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice: pickedSlice,
        winner: null,
        pronouns: null,
        wildcardKind: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        pickedSecretNumber: pickedNumber,
        question: null,
        challenge: null,
        remaining: 0,
        total: 0,
        reshuffled: false
      };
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

    if (gameMode === "carrot-in-a-box") {
      if (carrotState && carrotState.phase !== "idle") {
        return { ok: false, error: "Finish the current Carrot in a Box duel before spinning again." };
      }

      const slices = buildWheelSlices(players, false, roundNumber);
      const sliceAngle = 360 / slices.length;

      const unplayedIndices = players
        .map((p, i) => (!p.playedThisRound ? i : -1))
        .filter(i => i >= 0);
      const swapperPool = unplayedIndices.length > 0 ? unplayedIndices : slices.map((_, i) => i);
      const swapperIndex = swapperPool[randomInt(swapperPool.length)];
      const swapper = players[swapperIndex];

      const rawBlufferCandidates = slices.map((_, i) => i).filter(i => i !== swapperIndex);
      const nonRepeating =
        players.length >= 3 && lastCarrotPair
          ? rawBlufferCandidates.filter(
              i => !(players[i].id === lastCarrotPair!.blufferId && swapper.id === lastCarrotPair!.swapperId)
            )
          : rawBlufferCandidates;
      const blufferCandidates = nonRepeating.length > 0 ? nonRepeating : rawBlufferCandidates;
      const blufferIndex = blufferCandidates[randomInt(blufferCandidates.length)];
      const bluffer = players[blufferIndex];

      const jitterPct = (randomInt(41) - 20) / 100;
      const targetSliceAngle = (swapperIndex + 0.5 + jitterPct) * sliceAngle;
      const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = (7 + randomInt(3)) * 360;
      wheelRotation += fullSpins + deltaMod;

      const innerJitterPct = (randomInt(41) - 20) / 100;
      const targetInnerAngle = (blufferIndex + 0.5 + innerJitterPct) * sliceAngle;
      const desiredInnerMod = (360 - (targetInnerAngle % 360) + 360) % 360;
      const currentInnerMod = ((innerWheelRotation % 360) + 360) % 360;
      const ccwDeltaMod = (currentInnerMod - desiredInnerMod + 360) % 360;
      const innerFullSpins = (5 + randomInt(3)) * 360;
      innerWheelRotation -= innerFullSpins + ccwDeltaMod;

      clearTransientTurn();
      activePlayerId = swapper.id;
      activeAskerId = bluffer.id;
      lastCarrotPair = { blufferId: bluffer.id, swapperId: swapper.id };
      carrotDuelSeq++;
      const carrotInitialBox: CarrotBoxOwner = randomInt(2) === 0 ? "bluffer" : "swapper";

      carrotState = {
        phase: "peek-guard",
        blufferId: bluffer.id,
        swapperId: swapper.id,
        carrotInitialBox,
        boxesSwapped: false,
        swapCount: 0,
        openedBoxes: { bluffer: false, swapper: false },
        swapperChoseSwap: null,
        finalCarrotHolder: null,
        winnerId: null,
        loserId: null,
        currentBluffSpark: null,
        duelNumber: carrotDuelSeq
      };

      return {
        ok: true,
        winnerSliceIndex: swapperIndex,
        winnerSlice: slices[swapperIndex],
        winner: swapper,
        askerSliceIndex: blufferIndex,
        askerSlice: slices[blufferIndex],
        asker: bluffer,
        pronouns: getPronouns(swapper.gender),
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

    if (gameMode === "sing-with-a-twist") {
      if (singState && singState.phase !== "idle") {
        return { ok: false, error: "Finish the current Sing with a Twist turn before spinning again." };
      }
      const slices = buildWheelSlices(players, false, roundNumber);
      const unplayedIndices = players
        .map((p, i) => (!p.playedThisRound ? i : -1))
        .filter(i => i >= 0);
      const pool = unplayedIndices.length > 0 ? unplayedIndices : slices.map((_, i) => i);
      const winnerSliceIndex = pool[randomInt(pool.length)];
      const winnerSlice = slices[winnerSliceIndex];
      const singer = players[winnerSliceIndex];

      const sliceAngle = 360 / slices.length;
      const jitterPct = (randomInt(41) - 20) / 100;
      const targetSliceAngle = (winnerSliceIndex + 0.5 + jitterPct) * sliceAngle;
      const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = (7 + randomInt(3)) * 360;
      wheelRotation += fullSpins + deltaMod;

      clearTransientTurn();
      activePlayerId = singer.id;
      singPerformanceSeq++;
      singState = {
        phase: "ready-to-pull",
        singerId: singer.id,
        currentSong: null,
        currentTwist: null,
        songRerollsLeft: 1,
        rollNonce: 0,
        lastRollScope: "both",
        performanceNumber: singPerformanceSeq
      };

      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice,
        winner: singer,
        pronouns: getPronouns(singer.gender),
        wildcardKind: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        question: null,
        challenge: null,
        remaining: 0,
        total: 0,
        reshuffled: false
      };
    }

    if (gameMode === "the-impressionalist") {
      if (impressionState && impressionState.phase !== "idle") {
        return {
          ok: false,
          error: "Finish the current Impressionalist scene before spinning again."
        };
      }
      const slices = buildWheelSlices(players, false, roundNumber);
      const unplayedIndices = players
        .map((p, i) => (!p.playedThisRound ? i : -1))
        .filter(i => i >= 0);
      const pool = unplayedIndices.length > 0 ? unplayedIndices : slices.map((_, i) => i);
      const winnerSliceIndex = pool[randomInt(pool.length)];
      const winnerSlice = slices[winnerSliceIndex];
      const performer = players[winnerSliceIndex];

      const sliceAngle = 360 / slices.length;
      const jitterPct = (randomInt(41) - 20) / 100;
      const targetSliceAngle = (winnerSliceIndex + 0.5 + jitterPct) * sliceAngle;
      const desiredMod = (360 - (targetSliceAngle % 360) + 360) % 360;
      const currentMod = ((wheelRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = (7 + randomInt(3)) * 360;
      wheelRotation += fullSpins + deltaMod;

      clearTransientTurn();
      activePlayerId = performer.id;
      impressionSceneSeq++;
      impressionState = {
        phase: "clapper",
        performerId: performer.id,
        currentCard: null,
        currentDirectorTwist: null,
        recastsLeft: 1,
        sceneNumber: impressionSceneSeq
      };

      return {
        ok: true,
        winnerSliceIndex,
        winnerSlice,
        winner: performer,
        pronouns: getPronouns(performer.gender),
        wildcardKind: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        question: null,
        challenge: null,
        remaining: 0,
        total: 0,
        reshuffled: false
      };
    }

    if (wildcardState && wildcardState.phase !== "resolved") {
      return { ok: false, error: "Flip and resolve the current Casino Wildcard before spinning again." };
    }

    const slices = buildWheelSlices(
      players,
      funModes.wildcards,
      roundNumber,
      funModes.wildcardIntensity
    );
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
          wildcardSlot: null,
          wildcardCard: null,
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
        wildcardSlot: null,
        wildcardCard: null,
        pendingPassFrom: null,
        sliceAngle,
        wheelRotation,
        challenge: null,
        ...draw
      };
    }

    // Casino Wild, Sapphire Jackpot, or Card of Doom slice landed!
    const slotType: WildcardSlot =
      winnerSlice.wildcardSlot === "doom"
        ? "doom"
        : winnerSlice.wildcardSlot === "jackpot"
          ? "jackpot"
          : "wild";
    const card = drawWildcardCard(slotType);
    const unplayed = players.filter(p => !p.playedThisRound);
    const holderPool = unplayed.length > 0 ? unplayed : players;
    const holder = holderPool[randomInt(holderPool.length)] ?? players[0];

    activePlayerId = holder.id;
    activeWildcard = winnerSlice.wildcardKind ?? "group-question";
    wildcardSeq++;
    turnStats.wildcardsDrawn++;
    if (card.tier === "doom") {
      turnStats.doomsTriggered++;
    } else if (card.tier === "jackpot") {
      turnStats.jackpotsTriggered++;
    }
    wildcardState = {
      phase: "sealed",
      slotType,
      card,
      holderId: holder.id,
      targetId: null,
      shieldBlocked: false,
      sequenceNumber: wildcardSeq
    };

    return {
      ok: true,
      winnerSliceIndex,
      winnerSlice,
      winner: holder,
      pronouns: getPronouns(holder.gender),
      wildcardKind: activeWildcard,
      wildcardSlot: slotType,
      wildcardCard: card,
      pendingPassFrom: null,
      sliceAngle,
      wheelRotation,
      question: null,
      challenge: null,
      remaining: decks.get(selectedLevel)?.length ?? 0,
      total: questionsByLevel.get(selectedLevel)?.length ?? 0,
      reshuffled: false
    };
  }

  function drawPenalty(options?: { preferDoom?: boolean }): DrawPenaltyResult {
    if (!penaltiesEnabled || penalties.length === 0) {
      currentPenalty = null;
      return { penalty: null, canSwap: false, reshuffled: false };
    }
    const poolKey = getPenaltyPoolKey(Boolean(options?.preferDoom));
    const cacheKey = `${playSetting}:${poolKey}`;
    lastPenaltyPoolKey = poolKey;
    let queue = penaltyPoolDecks.get(cacheKey);
    let reshuffled = false;
    if (!queue || queue.length === 0) {
      const source = getPenaltiesForPool(poolKey, false);
      queue = shuffleArray(source, randomInt);
      penaltyPoolDecks.set(cacheKey, queue);
      reshuffled = true;
    }
    const penalty = queue.pop() || null;
    currentPenalty = penalty;
    return {
      penalty,
      canSwap: penalty?.type === "physical",
      reshuffled
    };
  }

  function swapToSpokenPenalty(): DrawPenaltyResult {
    const poolKey = lastPenaltyPoolKey;
    const cacheKey = `${playSetting}:${poolKey}`;
    const allSpoken = getPenaltiesForPool(poolKey, true);
    if (allSpoken.length === 0) {
      return { penalty: currentPenalty, canSwap: false, reshuffled: false };
    }
    let queue = spokenPenaltyPoolDecks.get(cacheKey);
    let reshuffled = false;
    if (!queue || queue.length === 0) {
      queue = shuffleArray(allSpoken, randomInt);
      spokenPenaltyPoolDecks.set(cacheKey, queue);
      reshuffled = true;
    }
    let next = queue.pop() || null;
    if (currentPenalty && next && next.id === currentPenalty.id && allSpoken.length > 1) {
      if (queue.length === 0) {
        queue = shuffleArray(allSpoken, randomInt);
        spokenPenaltyPoolDecks.set(cacheKey, queue);
        reshuffled = true;
      }
      const alt = queue.pop() || null;
      queue.unshift(next);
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
    if (gameMode === "kings-game" && kingsState && loved > 0) {
      const calledPlayerIds = new Set(
        kingsState.slips
          .filter(s => s.secretNumber !== null && kingsState!.calledNumbers.includes(s.secretNumber))
          .map(s => s.drawnByPlayerId)
          .filter((id): id is string => Boolean(id))
      );
      if (calledPlayerIds.size > 0) {
        players = players.map(p =>
          calledPlayerIds.has(p.id)
            ? { ...p, stats: { ...p.stats, lovedVotes: p.stats.lovedVotes + loved } }
            : p
        );
      }
      awaitingVote = false;
      return;
    }
    if (gameMode === "carrot-in-a-box" && carrotState && loved > 0) {
      const targetId = carrotState.winnerId ?? carrotState.blufferId ?? activePlayerId;
      if (targetId) {
        players = players.map(p =>
          p.id === targetId
            ? { ...p, stats: { ...p.stats, lovedVotes: p.stats.lovedVotes + loved } }
            : p
        );
      }
      awaitingVote = false;
      return;
    }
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
    if (gameMode === "carrot-in-a-box" && carrotState) {
      const swapperId = carrotState.swapperId ?? activePlayerId;
      const loserId = carrotState.loserId;
      if (outcome === "penalty") {
        turnStats.penaltiesTaken++;
      }

      players = players.map(p => {
        const isSwapper = p.id === swapperId;
        const isLoser = p.id === loserId;
        if (!isSwapper && !isLoser) return p;
        return {
          ...p,
          playedThisRound: isSwapper ? true : p.playedThisRound,
          stats: {
            ...p.stats,
            penaltiesTaken:
              p.stats.penaltiesTaken + (isLoser && outcome === "penalty" ? 1 : 0)
          }
        };
      });

      clearTransientTurn();
      resetCarrotIdle();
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

    if (gameMode === "sing-with-a-twist" && singState) {
      const singerId = singState.singerId ?? activePlayerId;
      const didSing = outcome === "sing-completed" || outcome === "answered";
      const usedNoReroll = singState.songRerollsLeft > 0;

      if (didSing) {
        turnStats.answered++;
        turnStats.songsCompleted++;
      } else if (outcome === "penalty") {
        turnStats.skipped++;
        turnStats.penaltiesTaken++;
      } else {
        turnStats.skipped++;
      }

      if (singerId) {
        players = players.map(p => {
          if (p.id !== singerId) return p;
          const nextStreak = didSing ? p.stats.currentStreak + 1 : 0;
          return {
            ...p,
            playedThisRound: true,
            stats: {
              ...p.stats,
              answered: p.stats.answered + (didSing ? 1 : 0),
              songsCompleted: p.stats.songsCompleted + (didSing ? 1 : 0),
              firstTakeSongs: p.stats.firstTakeSongs + (didSing && usedNoReroll ? 1 : 0),
              penaltiesTaken: p.stats.penaltiesTaken + (outcome === "penalty" ? 1 : 0),
              currentStreak: nextStreak,
              bestStreak: Math.max(p.stats.bestStreak, nextStreak)
            }
          };
        });
      }

      clearTransientTurn();
      resetSingIdle();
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

    if (gameMode === "the-impressionalist" && impressionState) {
      const performerId = impressionState.performerId ?? activePlayerId;
      const didPerform = outcome === "impression-completed" || outcome === "answered";
      const usedNoRecast = impressionState.recastsLeft > 0;

      if (didPerform) {
        turnStats.answered++;
        turnStats.impressionsCompleted++;
      } else if (outcome === "penalty") {
        turnStats.skipped++;
        turnStats.penaltiesTaken++;
      } else {
        turnStats.skipped++;
      }

      if (performerId) {
        players = players.map(p => {
          if (p.id !== performerId) return p;
          const nextStreak = didPerform ? p.stats.currentStreak + 1 : 0;
          return {
            ...p,
            playedThisRound: true,
            stats: {
              ...p.stats,
              answered: p.stats.answered + (didPerform ? 1 : 0),
              impressionsCompleted: p.stats.impressionsCompleted + (didPerform ? 1 : 0),
              oneTakeImpressions: p.stats.oneTakeImpressions + (didPerform && usedNoRecast ? 1 : 0),
              penaltiesTaken: p.stats.penaltiesTaken + (outcome === "penalty" ? 1 : 0),
              currentStreak: nextStreak,
              bestStreak: Math.max(p.stats.bestStreak, nextStreak)
            }
          };
        });
      }

      clearTransientTurn();
      resetImpressionIdle();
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
    } else if (outcome === "king-completed") {
      turnStats.answered++;
      turnStats.decreesCompleted++;
    } else if (outcome === "penalty") {
      turnStats.skipped++;
      turnStats.penaltiesTaken++;
    } else {
      turnStats.skipped++;
    }

    if (gameMode === "kings-game" && kingsState) {
      const kingId = kingsState.kingPlayerId;
      const calledPlayerIds = new Set(
        kingsState.slips
          .filter(s => s.secretNumber !== null && kingsState!.calledNumbers.includes(s.secretNumber))
          .map(s => s.drawnByPlayerId)
          .filter((id): id is string => Boolean(id))
      );
      const didComplete = outcome === "king-completed" || outcome === "answered";

      players = players.map(p => {
        const isKing = p.id === kingId;
        const isCalled = calledPlayerIds.has(p.id);
        if (!isKing && !isCalled) return p;

        const nextStreak = isCalled ? (didComplete ? p.stats.currentStreak + 1 : 0) : p.stats.currentStreak;
        return {
          ...p,
          playedThisRound: isKing ? true : p.playedThisRound,
          stats: {
            ...p.stats,
            timesKing: p.stats.timesKing + (isKing ? 1 : 0),
            timesCalled: p.stats.timesCalled + (isCalled ? 1 : 0),
            kingDaresCompleted: p.stats.kingDaresCompleted + (isCalled && didComplete ? 1 : 0),
            answered: p.stats.answered + (isCalled && didComplete ? 1 : 0),
            penaltiesTaken: p.stats.penaltiesTaken + (isCalled && outcome === "penalty" ? 1 : 0),
            currentStreak: nextStreak,
            bestStreak: Math.max(p.stats.bestStreak, nextStreak)
          }
        };
      });

      clearTransientTurn();
      const roundComplete =
        players.length >= MIN_KINGS_GAME_PLAYERS && players.every(p => p.playedThisRound);
      const badges = roundComplete && funModes.badges ? computeRoundBadges(players, gameMode) : [];
      if (!roundComplete) {
        startKingsDeal();
      }
      return {
        roundNumber,
        roundComplete,
        playedCount: players.filter(p => p.playedThisRound).length,
        totalPlayers: players.length,
        turnStats: { ...turnStats },
        badges
      };
    }

    if (gameMode === "sing-with-a-twist" && singState) {
      const singerId = singState.singerId ?? activePlayerId;
      const didSing = outcome === "sing-completed" || outcome === "answered";
      const usedNoReroll = singState.songRerollsLeft > 0;

      if (didSing) {
        turnStats.answered++;
        turnStats.songsCompleted++;
      } else if (outcome === "penalty") {
        turnStats.skipped++;
        turnStats.penaltiesTaken++;
      } else {
        turnStats.skipped++;
      }

      if (singerId) {
        players = players.map(p => {
          if (p.id !== singerId) return p;
          const nextStreak = didSing ? p.stats.currentStreak + 1 : 0;
          return {
            ...p,
            playedThisRound: true,
            stats: {
              ...p.stats,
              answered: p.stats.answered + (didSing ? 1 : 0),
              songsCompleted: p.stats.songsCompleted + (didSing ? 1 : 0),
              firstTakeSongs: p.stats.firstTakeSongs + (didSing && usedNoReroll ? 1 : 0),
              penaltiesTaken: p.stats.penaltiesTaken + (outcome === "penalty" ? 1 : 0),
              currentStreak: nextStreak,
              bestStreak: Math.max(p.stats.bestStreak, nextStreak)
            }
          };
        });
      }

      clearTransientTurn();
      resetSingIdle();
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

    if (activePlayerId || activeAskerId) {
      players = players.map(p => {
        if (p.id === activePlayerId) {
          const didAnswer =
            outcome === "answered" ||
            outcome === "challenge-completed" ||
            outcome === "truth-completed" ||
            outcome === "dare-completed";
          const nextStreak = didAnswer ? p.stats.currentStreak + 1 : 0;
          const survivedDoom = activeTurnWasDoom && (didAnswer || outcome === "penalty");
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
              doomsSurvived: p.stats.doomsSurvived + (survivedDoom ? 1 : 0),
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
      daresCompleted: 0,
      decreesCompleted: 0,
      carrotDuels: 0,
      carrotSwaps: 0,
      successfulBluffs: 0,
      songsCompleted: 0,
      songRerollsUsed: 0,
      impressionsCompleted: 0,
      impressionRecastsUsed: 0,
      wildcardsDrawn: 0,
      doomsTriggered: 0,
      jackpotsTriggered: 0
    };
    // Earned Golden Shields and Power Deflect cards carry over across rounds!
    players = players.map(p => ({
      ...p,
      playedThisRound: false,
      shields: p.shields,
      deflects: p.deflects,
      stats: emptyPlayerStats()
    }));
    lastTodPair = null;
    lastCarrotPair = null;
    clearTransientTurn();
    if (gameMode === "kings-game") {
      startKingsDeal();
    } else if (gameMode === "carrot-in-a-box") {
      resetCarrotIdle();
    } else if (gameMode === "sing-with-a-twist") {
      resetSingIdle();
    } else if (gameMode === "the-impressionalist") {
      resetImpressionIdle();
    }
    return roundNumber;
  }

  function getSnapshot(): GameSnapshot {
    const activePlayer = players.find(p => p.id === activePlayerId) || null;
    const activeAsker = players.find(p => p.id === activeAskerId) || null;
    const pendingPassFrom = players.find(p => p.id === pendingPassFromId) || null;
    const isDualRing = gameMode === "truth-or-dare" || gameMode === "carrot-in-a-box";
    const isKings = gameMode === "kings-game";
    const isNoWildcard =
      isDualRing || gameMode === "sing-with-a-twist" || gameMode === "the-impressionalist";
    const wheelSlices = isKings
      ? players.length >= MIN_KINGS_GAME_PLAYERS
        ? buildSecretNumberSlices(players.length - 1)
        : []
      : buildWheelSlices(
          players,
          isNoWildcard ? false : funModes.wildcards,
          roundNumber,
          funModes.wildcardIntensity
        );

    return {
      gameMode,
      players: players.map(p => ({ ...p, stats: { ...p.stats } })),
      wheelSlices,
      askerSlices: isDualRing ? buildWheelSlices(players, false, roundNumber) : [],
      selectedLevel,
      penaltiesEnabled,
      penaltySpice,
      playSetting,
      activePenaltyPoolCount: getActivePenaltyPoolCount(),
      funModes: { ...funModes },
      roundNumber,
      wheelRotation,
      innerWheelRotation,
      activePlayer,
      activeAsker,
      activePronouns: activePlayer ? getPronouns(activePlayer.gender) : null,
      activeWildcard,
      wildcardState: wildcardState
        ? { ...wildcardState, card: { ...wildcardState.card } }
        : null,
      activeCurse: activeCurse ? { ...activeCurse } : null,
      wildcardNote,
      doubleRemaining,
      questionTotal,
      penaltiesRemaining,
      penaltyTotal,
      pendingPassFrom,
      truthOrDareChoice,
      currentQuestion,
      currentChallenge,
      currentPenalty,
      awaitingVote,
      canStart: canStart(),
      minPlayersRequired: getMinPlayersRequired(),
      playedCount: players.filter(p => p.playedThisRound).length,
      turnStats: { ...turnStats },
      levels: getLevelSummary(),
      kingsState: kingsState
        ? {
            ...kingsState,
            slips: kingsState.slips.map(s => ({ ...s })),
            calledNumbers: [...kingsState.calledNumbers]
          }
        : null,
      carrotState: carrotState
        ? {
            ...carrotState,
            openedBoxes: { ...carrotState.openedBoxes },
            currentBluffSpark: carrotState.currentBluffSpark
              ? { ...carrotState.currentBluffSpark }
              : null
          }
        : null,
      carrotTimerSeconds,
      singState: singState
        ? {
            ...singState,
            currentSong: singState.currentSong ? { ...singState.currentSong } : null,
            currentTwist: singState.currentTwist ? { ...singState.currentTwist } : null
          }
        : null,
      selectedSingVibe,
      customSongs: customSongs.map(s => ({ ...s })),
      activeSongPoolCount: getActiveSongPool().length,
      impressionState: impressionState
        ? {
            ...impressionState,
            currentCard: impressionState.currentCard ? { ...impressionState.currentCard } : null,
            currentDirectorTwist: impressionState.currentDirectorTwist
              ? { ...impressionState.currentDirectorTwist }
              : null
          }
        : null,
      selectedImpressionPack,
      activeImpressionPoolCount: getActiveImpressionPool().length
    };
  }

  function exportPrefs(): SavedPreferences {
    return {
      gameMode,
      players: players.map(({ name, gender, shields, deflects }) => ({
        name,
        gender,
        ...(shields > 0 ? { shields } : {}),
        ...(deflects > 0 ? { deflects } : {})
      })),
      selectedLevel,
      penaltiesEnabled,
      penaltySpice,
      playSetting,
      funModes: { ...funModes },
      carrotTimerSeconds,
      selectedSingVibe,
      customSongs: customSongs.map(({ title, artist, youtubeId }) =>
        youtubeId ? { title, artist, youtubeId } : { title, artist }
      ),
      selectedImpressionPack
    };
  }

  function hydratePrefs(saved: Partial<SavedPreferences> | null | undefined): void {
    if (!saved || typeof saved !== "object") return;
    if (Array.isArray(saved.players)) {
      players = [];
      for (const item of saved.players) {
        if (item && typeof item.name === "string") {
          const added = addPlayer(item.name, item.gender);
          if (added.ok && added.player) {
            const safeShields =
              typeof item.shields === "number" && Number.isFinite(item.shields)
                ? Math.max(0, Math.min(99, Math.floor(item.shields)))
                : 0;
            const safeDeflects =
              typeof item.deflects === "number" && Number.isFinite(item.deflects)
                ? Math.max(0, Math.min(99, Math.floor(item.deflects)))
                : 0;
            if (safeShields > 0 || safeDeflects > 0) {
              const targetId = added.player.id;
              players = players.map(p =>
                p.id === targetId ? { ...p, shields: safeShields, deflects: safeDeflects } : p
              );
            }
          }
        }
      }
    }
    if (typeof saved.selectedSingVibe === "string" && (SING_VIBES as readonly string[]).includes(saved.selectedSingVibe)) {
      selectedSingVibe = saved.selectedSingVibe as SingVibe;
    }
    if (Array.isArray(saved.customSongs)) {
      customSongs = [];
      for (const item of saved.customSongs) {
        if (item && typeof item.title === "string") {
          addCustomSong(item.title, item.artist, item.youtubeId);
        }
      }
    }
    singSongDeck = shuffleArray(getActiveSongPool(), randomInt);
    if (
      typeof saved.selectedImpressionPack === "string" &&
      (IMPRESSION_PACKS as readonly string[]).includes(saved.selectedImpressionPack)
    ) {
      selectedImpressionPack = saved.selectedImpressionPack as ImpressionPack;
    }
    impressionDeck = shuffleArray(getActiveImpressionPool(), randomInt);
    if (typeof saved.gameMode === "string" && (GAME_MODES as readonly string[]).includes(saved.gameMode)) {
      setGameMode(saved.gameMode as GameMode);
    }
    if (typeof saved.selectedLevel === "string" && (LEVELS as readonly string[]).includes(saved.selectedLevel)) {
      selectedLevel = saved.selectedLevel as IntensityLevel;
    }
    if (typeof saved.penaltiesEnabled === "boolean") {
      penaltiesEnabled = saved.penaltiesEnabled;
    }
    if (typeof saved.penaltySpice === "string" && (PENALTY_SPICES as readonly string[]).includes(saved.penaltySpice)) {
      penaltySpice = saved.penaltySpice as PenaltySpice;
    }
    if (typeof saved.playSetting === "string" && (PLAY_SETTINGS as readonly string[]).includes(saved.playSetting)) {
      playSetting = saved.playSetting as PlaySetting;
    }
    if (saved.funModes && typeof saved.funModes === "object") {
      setFunModes(saved.funModes);
    }
    if (
      saved.carrotTimerSeconds === 15 ||
      saved.carrotTimerSeconds === 30 ||
      saved.carrotTimerSeconds === 60
    ) {
      carrotTimerSeconds = saved.carrotTimerSeconds;
    }
  }

  function exportFullState(): EngineFullState {
    return {
      gameMode,
      players: players.map(p => ({ ...p, stats: { ...p.stats } })),
      nextPlayerSeq,
      selectedLevel,
      penaltiesEnabled,
      penaltySpice,
      playSetting,
      funModes: { ...funModes },
      roundNumber,
      wheelRotation,
      innerWheelRotation,
      activePlayerId,
      activeAskerId,
      truthOrDareChoice,
      activeWildcard,
      wildcardState: wildcardState
        ? { ...wildcardState, card: { ...wildcardState.card } }
        : null,
      wildcardSeq,
      activeCurse: activeCurse ? { ...activeCurse } : null,
      wildcardNote,
      activeTurnWasDoom,
      doubleRemaining,
      questionTotal,
      penaltiesRemaining,
      penaltyTotal,
      pendingPassFromId,
      currentQuestion: currentQuestion ? { ...currentQuestion } : null,
      currentChallenge: currentChallenge ? { ...currentChallenge } : null,
      currentPenalty: currentPenalty ? { ...currentPenalty } : null,
      awaitingVote,
      turnStats: { ...turnStats },
      kingsState: kingsState
        ? {
            ...kingsState,
            slips: kingsState.slips.map(s => ({ ...s })),
            calledNumbers: [...kingsState.calledNumbers],
            currentDareSpark: kingsState.currentDareSpark ? { ...kingsState.currentDareSpark } : null
          }
        : null,
      kingDealAssignments: [...kingDealAssignments.entries()].map(([k, v]) => [k, { ...v }]),
      kingDecreeSeq,
      carrotState: carrotState
        ? {
            ...carrotState,
            openedBoxes: { ...carrotState.openedBoxes },
            currentBluffSpark: carrotState.currentBluffSpark
              ? { ...carrotState.currentBluffSpark }
              : null
          }
        : null,
      carrotTimerSeconds,
      carrotDuelSeq,
      singState: singState
        ? {
            ...singState,
            currentSong: singState.currentSong ? { ...singState.currentSong } : null,
            currentTwist: singState.currentTwist ? { ...singState.currentTwist } : null
          }
        : null,
      selectedSingVibe,
      customSongs: customSongs.map(s => ({ ...s })),
      customSongSeq,
      singPerformanceSeq,
      impressionState: impressionState
        ? {
            ...impressionState,
            currentCard: impressionState.currentCard ? { ...impressionState.currentCard } : null,
            currentDirectorTwist: impressionState.currentDirectorTwist
              ? { ...impressionState.currentDirectorTwist }
              : null
          }
        : null,
      selectedImpressionPack,
      impressionSceneSeq
    };
  }

  function hydrateFullState(state: EngineFullState): void {
    if (!state || typeof state !== "object") return;
    gameMode = (GAME_MODES as readonly string[]).includes(state.gameMode)
      ? state.gameMode
      : "question-deck";
    players = Array.isArray(state.players)
      ? state.players.map(p => ({
          ...p,
          shields: typeof p.shields === "number" ? Math.max(0, Math.floor(p.shields)) : 0,
          deflects: typeof p.deflects === "number" ? Math.max(0, Math.floor(p.deflects)) : 0,
          stats: { ...emptyPlayerStats(), ...(p.stats ?? {}) }
        }))
      : [];
    nextPlayerSeq =
      typeof state.nextPlayerSeq === "number" && state.nextPlayerSeq > players.length
        ? state.nextPlayerSeq
        : players.length + 1;
    selectedLevel = (LEVELS as readonly string[]).includes(state.selectedLevel)
      ? state.selectedLevel
      : LEVELS[0];
    penaltiesEnabled = Boolean(state.penaltiesEnabled);
    penaltySpice = (PENALTY_SPICES as readonly string[]).includes(state.penaltySpice)
      ? state.penaltySpice
      : "all";
    playSetting = (PLAY_SETTINGS as readonly string[]).includes(state.playSetting)
      ? state.playSetting
      : "in-person";
    funModes = { ...DEFAULT_FUN_MODES, ...(state.funModes ?? {}) };
    roundNumber = typeof state.roundNumber === "number" && state.roundNumber >= 1 ? state.roundNumber : 1;
    wheelRotation = typeof state.wheelRotation === "number" ? state.wheelRotation : 0;
    innerWheelRotation = typeof state.innerWheelRotation === "number" ? state.innerWheelRotation : 0;
    activePlayerId = state.activePlayerId ?? null;
    activeAskerId = state.activeAskerId ?? null;
    truthOrDareChoice = state.truthOrDareChoice ?? null;
    activeWildcard = state.activeWildcard ?? null;
    wildcardState = state.wildcardState
      ? { ...state.wildcardState, card: { ...state.wildcardState.card } }
      : null;
    wildcardSeq = typeof state.wildcardSeq === "number" ? state.wildcardSeq : 0;
    activeCurse = state.activeCurse ? { ...state.activeCurse } : null;
    wildcardNote = state.wildcardNote ?? null;
    activeTurnWasDoom = Boolean(state.activeTurnWasDoom);
    doubleRemaining = typeof state.doubleRemaining === "number" ? state.doubleRemaining : 0;
    questionTotal = typeof state.questionTotal === "number" ? state.questionTotal : 1;
    penaltiesRemaining = typeof state.penaltiesRemaining === "number" ? state.penaltiesRemaining : 0;
    penaltyTotal = typeof state.penaltyTotal === "number" ? state.penaltyTotal : 1;
    pendingPassFromId = state.pendingPassFromId ?? null;
    currentQuestion = state.currentQuestion ? { ...state.currentQuestion } : null;
    currentChallenge = state.currentChallenge ? { ...state.currentChallenge } : null;
    currentPenalty = state.currentPenalty ? { ...state.currentPenalty } : null;
    awaitingVote = Boolean(state.awaitingVote);
    turnStats = Object.assign(
      {
        answered: 0,
        skipped: 0,
        penaltiesTaken: 0,
        challengesCompleted: 0,
        truthsCompleted: 0,
        daresCompleted: 0,
        decreesCompleted: 0,
        carrotDuels: 0,
        carrotSwaps: 0,
        successfulBluffs: 0,
        songsCompleted: 0,
        songRerollsUsed: 0,
        impressionsCompleted: 0,
        impressionRecastsUsed: 0,
        wildcardsDrawn: 0,
        doomsTriggered: 0,
        jackpotsTriggered: 0
      },
      state.turnStats ?? {}
    );
    kingsState = state.kingsState
      ? {
          ...state.kingsState,
          slips: state.kingsState.slips.map(s => ({ ...s })),
          calledNumbers: [...state.kingsState.calledNumbers],
          currentDareSpark: state.kingsState.currentDareSpark
            ? { ...state.kingsState.currentDareSpark }
            : null
        }
      : null;
    kingDealAssignments = new Map(
      Array.isArray(state.kingDealAssignments)
        ? state.kingDealAssignments.map(([k, v]) => [k, { ...v }])
        : []
    );
    kingDecreeSeq = typeof state.kingDecreeSeq === "number" ? state.kingDecreeSeq : 0;
    carrotState = state.carrotState
      ? {
          ...state.carrotState,
          openedBoxes: { ...state.carrotState.openedBoxes },
          currentBluffSpark: state.carrotState.currentBluffSpark
            ? { ...state.carrotState.currentBluffSpark }
            : null
        }
      : null;
    carrotTimerSeconds =
      state.carrotTimerSeconds === 15 || state.carrotTimerSeconds === 30 || state.carrotTimerSeconds === 60
        ? state.carrotTimerSeconds
        : 30;
    carrotDuelSeq = typeof state.carrotDuelSeq === "number" ? state.carrotDuelSeq : 0;
    singState = state.singState
      ? {
          ...state.singState,
          currentSong: state.singState.currentSong ? { ...state.singState.currentSong } : null,
          currentTwist: state.singState.currentTwist ? { ...state.singState.currentTwist } : null
        }
      : null;
    selectedSingVibe = (SING_VIBES as readonly string[]).includes(state.selectedSingVibe)
      ? state.selectedSingVibe
      : "All Vibes";
    customSongs = Array.isArray(state.customSongs) ? state.customSongs.map(s => ({ ...s })) : [];
    customSongSeq = typeof state.customSongSeq === "number" ? state.customSongSeq : customSongs.length + 1;
    singPerformanceSeq = typeof state.singPerformanceSeq === "number" ? state.singPerformanceSeq : 0;
    singSongDeck = shuffleArray(getActiveSongPool(), randomInt);
    impressionState = state.impressionState
      ? {
          ...state.impressionState,
          currentCard: state.impressionState.currentCard ? { ...state.impressionState.currentCard } : null,
          currentDirectorTwist: state.impressionState.currentDirectorTwist
            ? { ...state.impressionState.currentDirectorTwist }
            : null
        }
      : null;
    selectedImpressionPack = (IMPRESSION_PACKS as readonly string[]).includes(
      state.selectedImpressionPack
    )
      ? state.selectedImpressionPack
      : "All Casts";
    impressionSceneSeq = typeof state.impressionSceneSeq === "number" ? state.impressionSceneSeq : 0;
    impressionDeck = shuffleArray(getActiveImpressionPool(), randomInt);
  }

  return {
    addPlayer,
    removePlayer,
    canStart,
    setGameMode,
    chooseTruthOrDare,
    setCarrotTimerSeconds,
    openCarrotPeek,
    closeCarrotPeek,
    drawCarrotBluffSpark,
    clearCarrotBluffSpark,
    toggleCarrotSwap,
    lockCarrotBoxes,
    openCarrotBox,
    openAllCarrotBoxes,
    setSingVibe,
    addCustomSong,
    removeCustomSong,
    setCurrentSingYoutubeId,
    pullSingSlotLever,
    rerollSingSong,
    finishSingSlotRoll,
    setImpressionPack,
    snapClapperboard,
    recastImpression,
    drawDirectorTwist,
    clearDirectorTwist,
    startKingsDeal,
    pickKingSlip,
    confirmKingSlipPeek,
    enterKingDecree,
    toggleCalledNumber,
    drawKingDareSpark,
    clearKingDareSpark,
    revealCalledNumbers,
    setLevel,
    setPenaltiesEnabled,
    setPenaltySpice,
    setPlaySetting,
    setFunModes,
    getLevelSummary,
    drawQuestion,
    drawChallenge,
    switchChallengeToQuestion,
    advanceDoubleQuestion,
    assignPassedPlayer,
    usePowerDeflect,
    flipWildcardCard,
    useShieldOnWildcard,
    resolveWildcardCard,
    assignWildcardVictim,
    advanceMultiPenalty,
    spinWheel,
    drawPenalty,
    swapToSpokenPenalty,
    beginGroupVote,
    recordTurnVote,
    completeTurn,
    startNextRound,
    getSnapshot,
    exportFullState,
    hydrateFullState,
    exportPrefs,
    hydratePrefs
  };
}

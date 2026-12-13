import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  createGameEngine,
  type CarrotBluffItem,
  type CarrotBoxOwner,
  type CarrotTimerSeconds,
  type ChallengeItem,
  type FunModesConfig,
  type GameMode,
  type GameSnapshot,
  type GenderOption,
  type ImpressionItem,
  type ImpressionPack,
  type IntensityLevel,
  type KingDareItem,
  type PenaltyItem,
  type PenaltySpice,
  type PlaySetting,
  type QuestionItem,
  type SavedPreferences,
  type SingSongItem,
  type SingTwistItem,
  type SingVibe,
  type SpinResult,
  type TruthOrDareChoice,
  type TurnCompletionResult,
  type TurnOutcome,
  type VoteCounts,
  type WildcardCardItem
} from "./engine/gameEngine";
import { cycleSoundLevel, soundEngine, type SoundLevel } from "./audio/soundEngine";
import { EASE_EDITORIAL, REDUCED_OPACITY_TRANSITION } from "./motion/presets";
import {
  aggregateLiveVotes,
  canClientPerformAction,
  electHostClientId,
  generateRoomCode,
  getActiveTurnOwner,
  normalizeRoomCode,
  parseRoomCodeFromSearch
} from "./multiplayer/permissions";
import { connectRoomClient, type RoomClientHandle } from "./multiplayer/roomClient";
import {
  createRateLimiter,
  isValidReactionCode,
  redactFullStateForPublicSync,
  sanitizeText,
  validateClientAction
} from "./multiplayer/security";
import {
  REACTION_OPTIONS,
  type ClientAction,
  type ClientActionEnvelope,
  type FloatingReaction,
  type LiveFeedEntry,
  type LiveVoteState,
  type PrivateSecretPacket,
  type ReactionCode,
  type RoomConnectionStatus,
  type RoomPresenceMember,
  type RoomSpinEvent,
  type RoomSyncPacket,
  type RoomTransportKind
} from "./multiplayer/roomTypes";
import { IntroSplash } from "./components/IntroSplash";
import { TopBar } from "./components/TopBar";
import { SetupStage } from "./components/SetupStage";
import { PlayStage } from "./components/PlayStage";
import { RoundCompleteModal } from "./components/RoundCompleteModal";
import { StatusView } from "./components/StatusView";
import { GuidedTour, type TourStep } from "./components/GuidedTour";
import { ConfettiBurst } from "./components/ConfettiBurst";
import { ReactionOverlay } from "./components/ReactionOverlay";

const STORAGE_KEY = "spin-and-know:v2";
const CLIENT_ID_STORAGE_KEY = "spin-and-know:client-id";

function getOrCreateClientId(): string {
  try {
    const existing = sessionStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const fresh =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `c-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(CLIENT_ID_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return `c-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}

const EMPTY_LIVE_VOTES: LiveVoteState = {
  active: false,
  revealed: false,
  votesByClient: {}
};

const INITIAL_SPIN_EVENT: RoomSpinEvent = {
  nonce: 0,
  wheelRotation: 0,
  innerWheelRotation: 0,
  isSpinning: false,
  winnerSliceId: null,
  askerSliceId: null,
  startedAt: 0
};

interface StoredState extends Partial<SavedPreferences> {
  theme?: "light" | "dark";
  soundEnabled?: boolean;
  soundLevel?: SoundLevel;
  tourCompleted?: boolean;
  todTourCompleted?: boolean;
  kingsTourCompleted?: boolean;
  carrotTourCompleted?: boolean;
  singTourCompleted?: boolean;
  impressionTourCompleted?: boolean;
  karaokeAutoplayEnabled?: boolean;
}

const SETUP_DECK_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-mode",
    selector: "#setup-mode-grid",
    label: "Setup",
    title: "Pick a game mode",
    body: "Play Question Deck for 1,500 curated questions across six levels, or switch between all six live party modes."
  },
  {
    id: "setup-players",
    selector: "#player-form",
    label: "Setup",
    title: "Invite your table",
    body: "Add 2 to 12 friends along with optional pronouns so every prompt card addresses players cleanly."
  },
  {
    id: "setup-level",
    selector: "#setup-level-grid",
    label: "Setup",
    title: "Pick the mood",
    body: "Choose an intensity level from Ice Breaker to Deep Dive, or Fun & Silly. You can switch levels anytime between spins."
  },
  {
    id: "setup-fun-modes",
    selector: ".fun-modes-block",
    label: "Setup",
    title: "Mix in house rules",
    body: "Toggle Brass wildcard wheel slices, post-answer group votes, timer rings, bonus challenges, and round badges."
  },
  {
    id: "setup-preview",
    selector: ".showcase-panel",
    label: "Setup",
    title: "Preview the wheel",
    body: "Watch equal tonal slices appear as friends join, then click Start game once two or more players are seated."
  },
  {
    id: "setup-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Control harmless forfeits",
    body: "Keep optional forfeits on for anyone who passes, toggle them off anytime, or tap Guide up top to replay these tips."
  }
];

const SETUP_TOD_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-tod-mode",
    selector: "#setup-mode-grid",
    label: "Truth or Dare",
    title: "Live Truth or Dare mode",
    body: "Truth or Dare skips pre-written questions completely. Your group brings the questions and dares live at the table."
  },
  {
    id: "setup-tod-players",
    selector: "#player-form",
    label: "Truth or Dare",
    title: "Fill both wheel rings",
    body: "Add 2 to 12 friends here. Every player claims an equal slice on both the inner Asker ring and the outer Answerer ring."
  },
  {
    id: "setup-tod-rules",
    selector: "#tod-rules-card",
    label: "Truth or Dare",
    title: "How each turn works",
    body: "One spin turns both rings in opposite directions so the Asker and Answerer are always two different friends."
  },
  {
    id: "setup-tod-fun-modes",
    selector: ".fun-modes-block",
    label: "Truth or Dare",
    title: "Active house rules",
    body: "Group vote, Timer ring, and Truth/Dare round badges stay active. Wildcards and challenge cards pause automatically."
  },
  {
    id: "setup-tod-preview",
    selector: ".showcase-panel",
    label: "Truth or Dare",
    title: "Concentric twin wheel",
    body: "The inner ring stops on Who Asks and the outer ring stops on Who Answers. Click Start Truth or Dare when everyone is ready."
  },
  {
    id: "setup-tod-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Chicken-out forfeits",
    body: "Leave Penalties On so anyone who refuses a Truth or Dare draws a harmless forfeit card, or tap Guide anytime for a refresher."
  }
];

const PLAY_DECK_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-deck-mode",
    selector: "#play-mode-switch",
    label: "Table",
    title: "Switch modes anytime",
    body: "Jump between Question Deck and Truth or Dare between turns without losing your roster."
  },
  {
    id: "play-wheel",
    selector: ".wheel-stage-box",
    label: "Table",
    title: "Spin the wheel",
    body: "Click Spin the wheel (or tap the center Brass hub) to pick the next friend with a smooth easing spin."
  },
  {
    id: "play-rail",
    selector: ".round-rail",
    label: "Table",
    title: "Track the round",
    body: "Watch who is still waiting for a turn this round. Friends who have spun softly step back until everyone gets a card."
  },
  {
    id: "play-level",
    selector: "#play-level-grid",
    label: "Table",
    title: "Shift the depth",
    body: "Switch prompt intensity anytime between turns. The remaining deck count updates beside each level."
  },
  {
    id: "play-deck",
    selector: ".deck-slot",
    label: "Table",
    title: "Answer, pass, or draw",
    body: "Read the card aloud, start the optional timer, mark Answered to move on, or tap Can't Answer for a lighthearted forfeit."
  }
];

const PLAY_TOD_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-tod-mode",
    selector: "#play-mode-switch",
    label: "Truth or Dare",
    title: "Quick mode toggle",
    body: "Switch back to Question Deck between spins whenever your table wants curated cards again."
  },
  {
    id: "play-tod-wheel",
    selector: ".wheel-stage-box",
    label: "Truth or Dare",
    title: "Two counter-spinning rings",
    body: "Tap Spin: the inner ring stops counter-clockwise first on Who Asks, then the outer ring stops clockwise on Who Answers."
  },
  {
    id: "play-tod-rail",
    selector: ".round-rail",
    label: "Truth or Dare",
    title: "Asker, Answerer, and rounds",
    body: "See who is asking and who is answering this turn. A round finishes once every friend has been the Answerer at least once."
  },
  {
    id: "play-tod-deck",
    selector: ".deck-slot",
    label: "Truth or Dare",
    title: "Truth, Dare, or Refuse",
    body: "The Answerer picks Truth or Dare while the Asker delivers it live. Mark it complete, or tap Refuse to draw a harmless forfeit."
  }
];

const SETUP_KINGS_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-kings-mode",
    selector: "#setup-mode-grid",
    label: "King's Game",
    title: "Classic King's Game mode",
    body: "You picked The King's Game: secret slips, one King, and mystery numbered dares. Switch modes anytime here."
  },
  {
    id: "setup-kings-players",
    selector: "#player-form",
    label: "King's Game",
    title: "Seat at least 3 friends",
    body: "Add 3 to 12 friends so there is 1 King plus at least two secret subjects (#1 and #2) for mystery dares."
  },
  {
    id: "setup-kings-rules",
    selector: "#kings-rules-card",
    label: "King's Game",
    title: "How royal rounds play",
    body: "Pass the device to draw slips secretly, reveal who is King, call secret numbers before seeing names, then flip and act."
  },
  {
    id: "setup-kings-fun-modes",
    selector: ".fun-modes-block",
    label: "King's Game",
    title: "Active party twists",
    body: "Group vote, Timer ring, and Royal Round Badges stay active. Question-deck wildcards and challenges pause automatically."
  },
  {
    id: "setup-kings-preview",
    selector: ".showcase-panel",
    label: "King's Game",
    title: "Secret Numbers Wheel",
    body: "The wheel holds #1 to #N-1 with no player names. During a decree, the King can spin it to pick random mystery numbers."
  },
  {
    id: "setup-kings-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Refuse forfeits & Guide",
    body: "Keep Penalties On so refusing a Royal Decree deals a harmless forfeit, or click Guide up top anytime to replay these tips."
  }
];

const PLAY_KINGS_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-kings-mode",
    selector: "#play-mode-switch",
    label: "King's Game",
    title: "Switch modes anytime",
    body: "Hop between Question Deck, Truth or Dare, and King's Game between turns without losing your roster."
  },
  {
    id: "play-kings-deck",
    selector: ".deck-slot",
    label: "King's Game",
    title: "Draw, hide, decree, flip!",
    body: "Pass the device so each player picks a face-down slip and hides it. Once the King is crowned, call secret numbers or tap Need a dare idea, then flip open who holds them."
  },
  {
    id: "play-kings-wheel",
    selector: ".wheel-stage-box",
    label: "King's Game",
    title: "Spin for mystery numbers",
    body: "During the King's Decree, spin this Secret Numbers Wheel to randomly add #1..#N-1 to your dare without knowing who holds them."
  },
  {
    id: "play-kings-rail",
    selector: ".round-rail",
    label: "King's Game",
    title: "Track the crown cycle",
    body: "See who holds the crown right now. Every player gets to reign as King once before the Round Complete celebration and Royal Badges."
  }
];

const SETUP_CARROT_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-carrot-mode",
    selector: "#setup-mode-grid",
    label: "Carrot in a Box",
    title: "Classic bluffing showdown",
    body: "You picked Carrot in a Box: two sealed boxes, one hidden carrot, and pure tabletop bluffing. Switch modes anytime here."
  },
  {
    id: "setup-carrot-players",
    selector: "#player-form",
    label: "Carrot in a Box",
    title: "Seat 2 to 12 friends",
    body: "Works great head-to-head with 2 friends or around a full party table of up to 12 players."
  },
  {
    id: "setup-carrot-rules",
    selector: "#carrot-rules-card",
    label: "Carrot in a Box",
    title: "Timed bluff & post-clock unbox",
    body: "The Bluffer peeks privately inside Box A, then the Bluff Clock (15s, 30s, or 60s) starts. Swap sealed boxes back and forth until 0s, then open the locked boxes to find out who won!"
  },
  {
    id: "setup-carrot-fun-modes",
    selector: ".fun-modes-block",
    label: "Carrot in a Box",
    title: "Active bluff rules",
    body: "The Bluff Clock is built in automatically. Group vote and Bluff Badges stay active while deck wildcards and challenges pause."
  },
  {
    id: "setup-carrot-preview",
    selector: ".showcase-panel",
    label: "Carrot in a Box",
    title: "Bluffer vs. Swapper wheel",
    body: "Inner ring picks the Bluffer (peeks first) and outer ring picks the Swapper (decides Keep or Swap) in one twin-ring spin."
  },
  {
    id: "setup-carrot-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Empty-box forfeits & Guide",
    body: "Leave Penalties On so whoever ends up with the empty box can draw a harmless forfeit, or tap Guide up top anytime."
  }
];

const PLAY_CARROT_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-carrot-mode",
    selector: "#play-mode-switch",
    label: "Carrot in a Box",
    title: "Switch modes between duels",
    body: "Jump between all four party modes anytime between spins without losing your player roster."
  },
  {
    id: "play-carrot-wheel",
    selector: ".wheel-stage-box",
    label: "Carrot in a Box",
    title: "Spin for Bluffer & Swapper",
    body: "One spin turns both rings in opposite directions: inner ring picks the Bluffer who peeks inside Box A, and outer ring picks the Swapper."
  },
  {
    id: "play-carrot-deck",
    selector: ".deck-slot",
    label: "Carrot in a Box",
    title: "Lift the 3D lids, swap on the clock!",
    body: "Once the wheel lands, the giant 3D boxes take center stage. Drag Box A's lid up privately to peek, swap sealed boxes until 0s, then pull each 3D lid off to see who won!"
  },
  {
    id: "play-carrot-rail",
    selector: ".round-rail",
    label: "Carrot in a Box",
    title: "Track the bluff round",
    body: "See who is bluffing and who is deciding this duel. Once every friend faces the boxes at least once, Round Complete awards Carrot Wins and Bluff Badges."
  }
];

const SETUP_SING_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-sing-mode",
    selector: "#setup-mode-grid",
    label: "Sing with a Twist",
    title: "Arcade karaoke mode",
    body: "You picked Sing with a Twist: spin for a singer, then pull the 2-reel arcade slot lever to roll a song and a wild twist."
  },
  {
    id: "setup-sing-players",
    selector: "#player-form",
    label: "Sing with a Twist",
    title: "Seat your singers",
    body: "Add 2 to 12 friends here. Everyone gets a turn on the mic before the round finishes."
  },
  {
    id: "setup-sing-vibes",
    selector: "#sing-setup-card",
    label: "Sing with a Twist",
    title: "Filter vibes & add custom songs",
    body: "Pick All Vibes or a single era/vibe (104 hits including Indie & Alt Pop and OPM Hits with embedded YouTube karaoke lyrics), and add custom songs with optional YouTube links right into Reel 1."
  },
  {
    id: "setup-sing-fun-modes",
    selector: ".fun-modes-block",
    label: "Sing with a Twist",
    title: "Active party twists",
    body: "Group vote, optional Timer ring (chorus clock), and Karaoke Badges stay active while question-deck wildcards pause."
  },
  {
    id: "setup-sing-preview",
    selector: ".showcase-panel",
    label: "Sing with a Twist",
    title: "Preview the singer wheel",
    body: "Spin chooses who grabs the mic, then the wheel docks aside so the giant 2-reel slot machine takes center stage."
  },
  {
    id: "setup-sing-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Stage fright forfeits & Guide",
    body: "Keep Penalties On so anyone with stage fright draws a harmless forfeit, or tap Guide up top anytime."
  }
];

const PLAY_SING_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-sing-mode",
    selector: "#play-mode-switch",
    label: "Sing with a Twist",
    title: "Switch modes between turns",
    body: "Jump between all five game modes anytime between turns without losing your players."
  },
  {
    id: "play-sing-wheel",
    selector: ".wheel-stage-box",
    label: "Sing with a Twist",
    title: "Spin for the singer",
    body: "Tap Spin to pick who takes the mic. Once they land, the wheel shrinks aside so the arcade slot machine takes over."
  },
  {
    id: "play-sing-slot",
    selector: ".deck-slot",
    label: "Sing with a Twist",
    title: "Roll Song + Twist & sing with lyrics!",
    body: "Drag the arcade lever down (or tap Pull lever) to roll Song + Twist. Once both reels lock, the 16:9 YouTube Karaoke lyrics player opens with your Twist pinned above it and an Expand theater mode!"
  },
  {
    id: "play-sing-rail",
    selector: ".round-rail",
    label: "Sing with a Twist",
    title: "Track the setlist",
    body: "Once everyone has taken the mic once, Round Complete crowns Showstopper, First-Take Pro, and Crowd Favorite."
  }
];

const SETUP_IMPRESSION_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "setup-imp-mode",
    selector: "#setup-mode-grid",
    label: "The Impressionalist",
    title: "Cinema impression party mode",
    body: "You picked The Impressionalist: spin to cast a star, snap open the Movie Clapperboard, and act out iconic movie and series lines."
  },
  {
    id: "setup-imp-players",
    selector: "#player-form",
    label: "The Impressionalist",
    title: "Seat your cast",
    body: "Add 2 to 12 friends here. Everyone gets a spotlight scene on set before the round finishes."
  },
  {
    id: "setup-imp-packs",
    selector: "#impression-setup-card",
    label: "The Impressionalist",
    title: "Choose your casting pack",
    body: "Play All Casts (100 roles) or filter by Hollywood Movies, TV & Streaming Series, or Pinoy Cinema & Series."
  },
  {
    id: "setup-imp-fun-modes",
    selector: ".fun-modes-block",
    label: "The Impressionalist",
    title: "Active cinema rules",
    body: "Group vote, optional Timer ring, and Cinema Round Badges (Oscar Winner, One-Take Wonder, Crowd Favorite) stay active."
  },
  {
    id: "setup-imp-preview",
    selector: ".showcase-panel",
    label: "The Impressionalist",
    title: "Preview the casting wheel",
    body: "Spin picks who steps onto the set, then the wheel docks aside so the Movie Clapperboard and actor portrait take center stage."
  },
  {
    id: "setup-imp-penalties",
    selector: "#btn-toggle-penalties",
    label: "Header",
    title: "Stage cut forfeits & Guide",
    body: "Keep Penalties On so anyone who calls Cut draws a harmless forfeit, or tap Guide up top anytime."
  }
];

const PLAY_IMPRESSION_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "play-imp-mode",
    selector: "#play-mode-switch",
    label: "The Impressionalist",
    title: "Switch modes between scenes",
    body: "Jump between all six game modes anytime between turns without losing your players."
  },
  {
    id: "play-imp-wheel",
    selector: ".wheel-stage-box",
    label: "The Impressionalist",
    title: "Spin to cast the next star",
    body: "Tap Spin to pick who steps onto the set. Once they land, the wheel docks aside for the Clapperboard spotlight."
  },
  {
    id: "play-imp-clapper",
    selector: ".deck-slot",
    label: "The Impressionalist",
    title: "Snap the slate & deliver the line",
    body: "Tap the Movie Clapperboard to reveal your actor portrait, character, and iconic quote. Use 1 free Re-cast, open a YouTube reference clip, or add an optional Director's Twist!"
  },
  {
    id: "play-imp-rail",
    selector: ".round-rail",
    label: "The Impressionalist",
    title: "Track the scene slate",
    body: "Once every friend acts a scene, Round Complete crowns Oscar Winner, One-Take Wonder, and Crowd Favorite."
  }
];

function readStorage(): StoredState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredState) : null;
  } catch {
    return null;
  }
}

function writeStorage(data: StoredState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function App() {
  const initialStorage = useRef(readStorage());

  const [theme, setTheme] = useState<"light" | "dark">(() =>
    initialStorage.current?.theme === "dark" ? "dark" : "light"
  );
  const [soundLevel, setSoundLevel] = useState<SoundLevel>(() => {
    const saved = initialStorage.current?.soundLevel;
    if (saved === "loud" || saved === "soft" || saved === "off") {
      return saved;
    }
    if (initialStorage.current?.soundEnabled === false) {
      return "off";
    }
    return "loud";
  });
  const [screen, setScreen] = useState<"intro" | "error" | "setup" | "play">("intro");
  const [isDeckLoading, setIsDeckLoading] = useState(true);
  const [loadedQuestions, setLoadedQuestions] = useState<readonly QuestionItem[]>([]);
  const [loadedSingSongs, setLoadedSingSongs] = useState<readonly SingSongItem[]>([]);
  const [loadedSingTwists, setLoadedSingTwists] = useState<readonly SingTwistItem[]>([]);
  const [penaltiesCount, setPenaltiesCount] = useState(0);
  const [challengesCount, setChallengesCount] = useState(0);
  const [loadError, setLoadError] = useState("");

  const engineRef = useRef<ReturnType<typeof createGameEngine> | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [spinNonce, setSpinNonce] = useState(0);
  const [winnerGlowSliceId, setWinnerGlowSliceId] = useState<string | null>(null);
  const [winnerAskerGlowSliceId, setWinnerAskerGlowSliceId] = useState<string | null>(null);
  const glowTimerRef = useRef<number | null>(null);
  const askerGlowTimerRef = useRef<number | null>(null);
  const pendingSpinRef = useRef<SpinResult | null>(null);
  const pendingOutcomeRef = useRef<TurnOutcome>("answered");

  const [reshuffleMessage, setReshuffleMessage] = useState("");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [roundSummary, setRoundSummary] = useState<TurnCompletionResult | null>(null);
  const [tourCompleted, setTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.tourCompleted)
  );
  const [todTourCompleted, setTodTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.todTourCompleted)
  );
  const [kingsTourCompleted, setKingsTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.kingsTourCompleted)
  );
  const [carrotTourCompleted, setCarrotTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.carrotTourCompleted)
  );
  const [singTourCompleted, setSingTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.singTourCompleted)
  );
  const [impressionTourCompleted, setImpressionTourCompleted] = useState<boolean>(() =>
    Boolean(initialStorage.current?.impressionTourCompleted)
  );
  const [karaokeAutoplay, setKaraokeAutoplay] = useState<boolean>(
    () => initialStorage.current?.karaokeAutoplayEnabled !== false
  );
  const [isTourOpen, setIsTourOpen] = useState(false);
  const tourTimerRef = useRef<number | null>(null);
  const [confetti, setConfetti] = useState<{
    key: number;
    intensity: "win" | "round" | "casino-gold" | "doom" | "jackpot";
  }>({
    key: 0,
    intensity: "win"
  });

  // Live online multiplayer state
  const myClientIdRef = useRef<string>(getOrCreateClientId());
  const myClientId = myClientIdRef.current;
  const [pendingInviteCode] = useState<string | null>(() =>
    typeof window !== "undefined" ? parseRoomCodeFromSearch(window.location.search) : null
  );
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [roomStatus, setRoomStatus] = useState<RoomConnectionStatus>("disconnected");
  const [roomError, setRoomError] = useState("");
  const [roomTransport, setRoomTransport] = useState<RoomTransportKind | null>(null);
  const [roomMembers, setRoomMembers] = useState<RoomPresenceMember[]>([]);
  const [hostClientId, setHostClientId] = useState<string | null>(null);
  const [clientToPlayer, setClientToPlayer] = useState<Record<string, string>>({});
  const [myDisplayName, setMyDisplayName] = useState("");
  const [myGender, setMyGender] = useState<GenderOption>("Prefer not to say");
  const [isSpectator, setIsSpectator] = useState(false);
  const [hostOverrideActive, setHostOverrideActive] = useState(false);
  const [liveVotes, setLiveVotes] = useState<LiveVoteState>(EMPTY_LIVE_VOTES);
  const [liveFeed, setLiveFeed] = useState<LiveFeedEntry[]>([]);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [privateKingSlip, setPrivateKingSlip] = useState<{
    decreeNumber: number;
    slipId: string;
    role: "king" | "number";
    secretNumber: number | null;
  } | null>(null);
  const [privateCarrotPeek, setPrivateCarrotPeek] = useState<{
    duelNumber: number;
    blufferHasCarrot: boolean;
  } | null>(null);

  const roomClientRef = useRef<RoomClientHandle | null>(null);
  const roomCodeRef = useRef<string | null>(null);
  const hostClientIdRef = useRef<string | null>(null);
  const roomMembersRef = useRef<RoomPresenceMember[]>(roomMembers);
  const departTimersRef = useRef<Map<string, number>>(new Map());
  const noHostTimerRef = useRef<number | null>(null);
  const actionLimiterRef = useRef(createRateLimiter(12, 3000));
  const chatLimiterRef = useRef(createRateLimiter(5, 5000));
  const reactionLimiterRef = useRef(createRateLimiter(6, 5000));
  const screenRef = useRef<"intro" | "error" | "setup" | "play">(screen);
  const roundSummaryRef = useRef<TurnCompletionResult | null>(roundSummary);
  const clientToPlayerRef = useRef<Record<string, string>>(clientToPlayer);
  const hostOverrideRef = useRef<boolean>(hostOverrideActive);
  const liveVotesRef = useRef<LiveVoteState>(liveVotes);
  const liveFeedRef = useRef<LiveFeedEntry[]>(liveFeed);
  const reshuffleRef = useRef<string>(reshuffleMessage);
  const liveAnnouncementRef = useRef<string>(liveAnnouncement);
  const spinEventRef = useRef<RoomSpinEvent>(INITIAL_SPIN_EVENT);
  const syncVersionRef = useRef<number>(0);
  const lastAppliedVersionRef = useRef<number>(0);
  const lastGuestSpinNonceRef = useRef<number>(0);
  const joinedAtRef = useRef<number>(Date.now());
  const myDisplayNameRef = useRef<string>(myDisplayName);
  const myGenderRef = useRef<GenderOption>(myGender);
  const isSpectatorRef = useRef<boolean>(isSpectator);
  const handleAuthoritativeActionRef = useRef<(env: ClientActionEnvelope) => void>(() => {});

  screenRef.current = screen;
  roundSummaryRef.current = roundSummary;
  clientToPlayerRef.current = clientToPlayer;
  hostOverrideRef.current = hostOverrideActive;
  liveVotesRef.current = liveVotes;
  liveFeedRef.current = liveFeed;
  reshuffleRef.current = reshuffleMessage;
  liveAnnouncementRef.current = liveAnnouncement;
  roomCodeRef.current = roomCode;
  hostClientIdRef.current = hostClientId;
  roomMembersRef.current = roomMembers;
  myDisplayNameRef.current = myDisplayName;
  myGenderRef.current = myGender;
  isSpectatorRef.current = isSpectator;

  const isInRoom = Boolean(roomCode);
  const isRoomHost = !isInRoom || hostClientId === myClientId;

  const pushFloatingReaction = useCallback((reaction: FloatingReaction) => {
    setFloatingReactions(prev => [...prev.slice(-10), reaction]);
    window.setTimeout(() => {
      setFloatingReactions(prev => prev.filter(item => item.id !== reaction.id));
    }, 2400);
  }, []);

  const appendFeedEntry = useCallback(
    (kind: LiveFeedEntry["kind"], senderName: string, text: string) => {
      const entry: LiveFeedEntry = {
        id: `fe-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind,
        senderName,
        text,
        timestamp: Date.now()
      };
      const next = [...liveFeedRef.current.slice(-39), entry];
      liveFeedRef.current = next;
      setLiveFeed(next);
      return entry;
    },
    []
  );

  const broadcastRoomState = useCallback(
    (overrideScreen?: "setup" | "play", overrideRoundSummary?: TurnCompletionResult | null) => {
      const client = roomClientRef.current;
      const eng = engineRef.current;
      const activeCode = roomCodeRef.current;
      if (!client || !eng || !activeCode || hostClientIdRef.current !== myClientId) return;
      const targetScreen =
        overrideScreen ?? (screenRef.current === "play" ? "play" : "setup");
      const targetRound =
        overrideRoundSummary !== undefined ? overrideRoundSummary : roundSummaryRef.current;
      syncVersionRef.current += 1;
      const rawFullState = eng.exportFullState();
      const redactedFullState = redactFullStateForPublicSync(rawFullState);
      const packet: RoomSyncPacket = {
        version: syncVersionRef.current,
        roomCode: activeCode,
        hostClientId: myClientId,
        screen: targetScreen,
        fullState: redactedFullState,
        snapshot: eng.getSnapshot(),
        spinEvent: { ...spinEventRef.current },
        liveVotes: {
          active: liveVotesRef.current.active,
          revealed: liveVotesRef.current.revealed,
          votesByClient: { ...liveVotesRef.current.votesByClient }
        },
        roundSummary: targetRound,
        clientToPlayer: { ...clientToPlayerRef.current },
        hostOverrideActive: hostOverrideRef.current,
        reshuffleMessage: reshuffleRef.current,
        liveAnnouncement: liveAnnouncementRef.current,
        activityFeed: [...liveFeedRef.current]
      };
      void client.broadcastSync(packet);

      // Deliver private secrets directly to the owning player's device when redacted publicly
      if (
        rawFullState.gameMode === "carrot-in-a-box" &&
        rawFullState.carrotState &&
        rawFullState.carrotState.blufferId &&
        rawFullState.carrotState.carrotInitialBox &&
        (rawFullState.carrotState.phase === "peek-guard" ||
          rawFullState.carrotState.phase === "peek-open" ||
          rawFullState.carrotState.phase === "bluff")
      ) {
        const blufferClientId = Object.entries(clientToPlayerRef.current).find(
          ([, pid]) => pid === rawFullState.carrotState!.blufferId
        )?.[0];
        if (blufferClientId && blufferClientId !== myClientId) {
          void client.sendPrivateSecret({
            targetClientId: blufferClientId,
            kind: "carrot-peek",
            duelNumber: rawFullState.carrotState.duelNumber,
            blufferHasCarrot: rawFullState.carrotState.carrotInitialBox === "bluffer"
          });
        }
      }

      if (rawFullState.gameMode === "kings-game" && rawFullState.kingsState) {
        const ks = rawFullState.kingsState;
        for (const slip of ks.slips) {
          if (!slip.drawnByPlayerId || !slip.role) continue;
          const targetClientId = Object.entries(clientToPlayerRef.current).find(
            ([, pid]) => pid === slip.drawnByPlayerId
          )?.[0];
          if (targetClientId && targetClientId !== myClientId) {
            void client.sendPrivateSecret({
              targetClientId,
              kind: "king-slip",
              decreeNumber: ks.decreeNumber,
              slipId: slip.id,
              role: slip.role,
              secretNumber: slip.secretNumber
            });
          }
        }
      }
    },
    [myClientId]
  );

  const removeDepartedPlayer = useCallback(
    (departedClientId: string, reason: "left" | "disconnected" = "left") => {
      const pendingTimer = departTimersRef.current.get(departedClientId);
      if (pendingTimer !== undefined) {
        window.clearTimeout(pendingTimer);
        departTimersRef.current.delete(departedClientId);
      }

      const eng = engineRef.current;
      if (!eng || hostClientIdRef.current !== myClientId) return;

      const pid = clientToPlayerRef.current[departedClientId];
      let changed = false;

      if (pid) {
        const departedPlayer = eng.getSnapshot().players.find(p => p.id === pid);
        const departedName = departedPlayer?.name ?? "A player";
        eng.removePlayer(pid);
        const nextMap = { ...clientToPlayerRef.current };
        delete nextMap[departedClientId];
        clientToPlayerRef.current = nextMap;
        setClientToPlayer(nextMap);
        appendFeedEntry(
          "system",
          departedName,
          reason === "left" ? `${departedName} left the room` : `${departedName} disconnected`
        );
        changed = true;
      }

      if (liveVotesRef.current.votesByClient[departedClientId]) {
        const nextVotesByClient = { ...liveVotesRef.current.votesByClient };
        delete nextVotesByClient[departedClientId];
        const nextVotes: LiveVoteState = {
          ...liveVotesRef.current,
          votesByClient: nextVotesByClient
        };
        liveVotesRef.current = nextVotes;
        setLiveVotes(nextVotes);
        changed = true;
      }

      if (!changed) return;

      const nextSnap = eng.getSnapshot();
      setSnapshot(nextSnap);

      if (screenRef.current === "play" && !nextSnap.canStart) {
        screenRef.current = "setup";
        setScreen("setup");
        appendFeedEntry(
          "system",
          "Room",
          "Not enough players left to continue. Returned to lobby."
        );
        broadcastRoomState("setup", null);
      } else {
        broadcastRoomState();
      }
    },
    [myClientId, appendFeedEntry, broadcastRoomState]
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#111322" : "#FFF7E6");
    }
  }, [theme]);

  useEffect(() => {
    soundEngine.setLevel(soundLevel);
  }, [soundLevel]);

  useEffect(() => {
    const handlePageHide = () => {
      const client = roomClientRef.current;
      if (!client) return;
      if (hostClientIdRef.current !== myClientId) {
        void client.sendClientAction({
          clientId: myClientId,
          senderName: myDisplayNameRef.current || "Player",
          action: { type: "leave-room" }
        });
      }
      void client.disconnect();
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      for (const timerId of departTimersRef.current.values()) {
        window.clearTimeout(timerId);
      }
      departTimersRef.current.clear();
      if (noHostTimerRef.current !== null) {
        window.clearTimeout(noHostTimerRef.current);
      }
      if (roomClientRef.current) {
        void roomClientRef.current.disconnect();
        roomClientRef.current = null;
      }
      if (glowTimerRef.current !== null) {
        window.clearTimeout(glowTimerRef.current);
      }
      if (askerGlowTimerRef.current !== null) {
        window.clearTimeout(askerGlowTimerRef.current);
      }
      if (tourTimerRef.current !== null) {
        window.clearTimeout(tourTimerRef.current);
      }
    };
  }, [myClientId]);

  const syncState = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    setSnapshot(eng.getSnapshot());
    if (!roomCodeRef.current) {
      writeStorage({
        ...eng.exportPrefs(),
        theme,
        soundEnabled: soundLevel !== "off",
        soundLevel,
        tourCompleted,
        todTourCompleted,
        kingsTourCompleted,
        carrotTourCompleted,
        singTourCompleted,
        impressionTourCompleted,
        karaokeAutoplayEnabled: karaokeAutoplay
      });
    } else if (hostClientIdRef.current === myClientId) {
      broadcastRoomState();
    }
  }, [
    theme,
    soundLevel,
    tourCompleted,
    todTourCompleted,
    kingsTourCompleted,
    carrotTourCompleted,
    singTourCompleted,
    impressionTourCompleted,
    karaokeAutoplay,
    myClientId,
    broadcastRoomState
  ]);

  useEffect(() => {
    if (!engineRef.current) return;
    writeStorage({
      ...engineRef.current.exportPrefs(),
      theme,
      soundEnabled: soundLevel !== "off",
      soundLevel,
      tourCompleted,
      todTourCompleted,
      kingsTourCompleted,
      carrotTourCompleted,
      singTourCompleted,
      impressionTourCompleted,
      karaokeAutoplayEnabled: karaokeAutoplay
    });
  }, [
    theme,
    soundLevel,
    tourCompleted,
    todTourCompleted,
    kingsTourCompleted,
    carrotTourCompleted,
    singTourCompleted,
    impressionTourCompleted,
    karaokeAutoplay
  ]);

  const loadDeck = useCallback(async (stayOnIntro = true) => {
    setIsDeckLoading(true);
    setLoadError("");
    if (stayOnIntro) {
      setScreen("intro");
    }
    try {
      const [qRes, pRes, cRes, kRes, cbRes, ssRes, stRes, impRes, wcRes] = await Promise.all([
        fetch("/questions.json", { cache: "no-store" }),
        fetch("/penalties.json", { cache: "no-store" }),
        fetch("/challenges.json", { cache: "no-store" }),
        fetch("/kingDares.json", { cache: "no-store" }),
        fetch("/carrotBluffs.json", { cache: "no-store" }),
        fetch("/singSongs.json", { cache: "no-store" }),
        fetch("/singTwists.json", { cache: "no-store" }),
        fetch("/impressions.json", { cache: "no-store" }),
        fetch("/wildcards.json", { cache: "no-store" })
      ]);
      if (
        !qRes.ok ||
        !pRes.ok ||
        !cRes.ok ||
        !kRes.ok ||
        !cbRes.ok ||
        !ssRes.ok ||
        !stRes.ok ||
        !impRes.ok ||
        !wcRes.ok
      ) {
        throw new Error(
          `HTTP ${qRes.status} / ${pRes.status} / ${cRes.status} / ${kRes.status} / ${cbRes.status} / ${ssRes.status} / ${stRes.status} / ${impRes.status} / ${wcRes.status}`
        );
      }
      const [
        questions,
        penalties,
        challenges,
        kingDares,
        carrotBluffs,
        singSongs,
        singTwists,
        impressions,
        wildcards
      ] = (await Promise.all([
        qRes.json(),
        pRes.json(),
        cRes.json(),
        kRes.json(),
        cbRes.json(),
        ssRes.json(),
        stRes.json(),
        impRes.json(),
        wcRes.json()
      ])) as [
        QuestionItem[],
        PenaltyItem[],
        ChallengeItem[],
        KingDareItem[],
        CarrotBluffItem[],
        SingSongItem[],
        SingTwistItem[],
        ImpressionItem[],
        WildcardCardItem[]
      ];

      if (
        !Array.isArray(questions) ||
        !Array.isArray(penalties) ||
        !Array.isArray(challenges) ||
        !Array.isArray(kingDares) ||
        !Array.isArray(carrotBluffs) ||
        !Array.isArray(singSongs) ||
        !Array.isArray(singTwists) ||
        !Array.isArray(impressions) ||
        !Array.isArray(wildcards)
      ) {
        throw new Error("A deck JSON file is not a valid JSON array.");
      }

      const eng = createGameEngine({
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
      if (initialStorage.current) {
        eng.hydratePrefs(initialStorage.current);
      }
      engineRef.current = eng;
      setLoadedQuestions(questions);
      setLoadedSingSongs(singSongs);
      setLoadedSingTwists(singTwists);
      setPenaltiesCount(penalties.length);
      setChallengesCount(challenges.length);
      setSnapshot(eng.getSnapshot());
      setIsDeckLoading(false);
      // If opened via a ?room=XXXXXX invite link, skip splash straight into the Join Room form!
      if (pendingInviteCode) {
        setScreen("setup");
      }
    } catch (err) {
      const hint =
        window.location.protocol === "file:"
          ? "Opening index.html directly over file:// blocks fetch() in modern browsers. Run npm run preview, npm run dev, or python -m http.server inside this folder, then click Retry loading deck."
          : `Error details: ${err instanceof Error ? err.message : String(err)}. Ensure questions.json, penalties.json, and challenges.json are available and click Retry loading deck.`;
      setLoadError(hint);
      setIsDeckLoading(false);
      setScreen("error");
    }
  }, []);

  useEffect(() => {
    void loadDeck(true);
  }, [loadDeck]);

  const handleEnterTable = () => {
    if (isDeckLoading || !snapshot) return;
    soundEngine.playCardDeal();
    setScreen("setup");
    if (!tourCompleted) {
      if (tourTimerRef.current !== null) {
        window.clearTimeout(tourTimerRef.current);
      }
      tourTimerRef.current = window.setTimeout(() => {
        setIsTourOpen(true);
        tourTimerRef.current = null;
      }, 450);
    }
  };

  const handleDismissTour = useCallback(() => {
    setIsTourOpen(false);
    setTourCompleted(true);
    if (screen === "play" && snapshot?.gameMode === "truth-or-dare") {
      setTodTourCompleted(true);
    }
    if (screen === "play" && snapshot?.gameMode === "kings-game") {
      setKingsTourCompleted(true);
    }
    if (screen === "play" && snapshot?.gameMode === "carrot-in-a-box") {
      setCarrotTourCompleted(true);
    }
    if (screen === "play" && snapshot?.gameMode === "sing-with-a-twist") {
      setSingTourCompleted(true);
    }
    if (screen === "play" && snapshot?.gameMode === "the-impressionalist") {
      setImpressionTourCompleted(true);
    }
  }, [screen, snapshot?.gameMode]);

  const ensurePlayerForMember = useCallback((member: RoomPresenceMember): boolean => {
    const eng = engineRef.current;
    if (!eng || member.isSpectator) return false;
    if (clientToPlayerRef.current[member.clientId]) return false;

    const snap = eng.getSnapshot();
    const boundPlayerIds = new Set(Object.values(clientToPlayerRef.current));
    const exactUnbound = snap.players.find(
      p => !boundPlayerIds.has(p.id) && p.name.toLowerCase() === member.name.trim().toLowerCase()
    );
    if (exactUnbound) {
      const nextMap = { ...clientToPlayerRef.current, [member.clientId]: exactUnbound.id };
      clientToPlayerRef.current = nextMap;
      setClientToPlayer(nextMap);
      return true;
    }

    let candidateName = member.name.trim().slice(0, 22) || "Player";
    let res = eng.addPlayer(candidateName, member.gender);
    if (!res.ok) {
      for (let suffix = 2; suffix <= 12 && !res.ok; suffix++) {
        candidateName = `${member.name.trim().slice(0, 17)} ${suffix}`;
        res = eng.addPlayer(candidateName, member.gender);
      }
    }
    if (res.ok && res.player) {
      const nextMap = { ...clientToPlayerRef.current, [member.clientId]: res.player.id };
      clientToPlayerRef.current = nextMap;
      setClientToPlayer(nextMap);
      appendFeedEntry("system", res.player.name, "Joined the room");
      return true;
    }
    return false;
  }, [appendFeedEntry]);

  const applyIncomingSyncPacket = useCallback((packet: RoomSyncPacket) => {
    const eng = engineRef.current;
    if (!eng || !packet || typeof packet !== "object") return;
    if (packet.roomCode !== roomCodeRef.current) return;
    if (typeof packet.version !== "number" || !packet.fullState || typeof packet.fullState !== "object") {
      return;
    }
    if (packet.hostClientId === myClientId) return;
    // Never let a newcomer's stray packet demote the active Host
    if (hostClientIdRef.current === myClientId) return;

    // Verify sender matches the Presence-elected Host when Presence members are known
    const currentMembers = roomMembersRef.current;
    if (currentMembers.length > 0) {
      const elected = electHostClientId(currentMembers, hostClientIdRef.current);
      if (elected && elected !== packet.hostClientId) {
        return;
      }
    }

    if (
      packet.hostClientId === hostClientIdRef.current &&
      packet.version < lastAppliedVersionRef.current
    ) {
      return;
    }
    lastAppliedVersionRef.current = packet.version;

    if (noHostTimerRef.current !== null) {
      window.clearTimeout(noHostTimerRef.current);
      noHostTimerRef.current = null;
    }
    setRoomError("");

    eng.hydrateFullState(packet.fullState);
    setSnapshot(eng.getSnapshot());
    hostClientIdRef.current = packet.hostClientId;
    setHostClientId(packet.hostClientId);
    clientToPlayerRef.current = packet.clientToPlayer ?? {};
    setClientToPlayer(packet.clientToPlayer ?? {});
    hostOverrideRef.current = Boolean(packet.hostOverrideActive);
    setHostOverrideActive(Boolean(packet.hostOverrideActive));
    liveVotesRef.current = packet.liveVotes ?? EMPTY_LIVE_VOTES;
    setLiveVotes(packet.liveVotes ?? EMPTY_LIVE_VOTES);
    roundSummaryRef.current = packet.roundSummary ?? null;
    setRoundSummary(packet.roundSummary ?? null);
    reshuffleRef.current = sanitizeText(packet.reshuffleMessage, 200);
    setReshuffleMessage(reshuffleRef.current);
    liveAnnouncementRef.current = sanitizeText(packet.liveAnnouncement, 280);
    setLiveAnnouncement(liveAnnouncementRef.current);

    const safeFeed: LiveFeedEntry[] = Array.isArray(packet.activityFeed)
      ? packet.activityFeed.slice(-40).map(item => ({
          id: typeof item.id === "string" ? item.id.slice(0, 48) : `fe-${Math.random().toString(36).slice(2, 8)}`,
          kind: item.kind === "chat" || item.kind === "action" ? item.kind : "system",
          senderName: sanitizeText(item.senderName, 22) || "Room",
          text: sanitizeText(item.text, 160),
          timestamp: typeof item.timestamp === "number" ? item.timestamp : Date.now()
        }))
      : [];
    liveFeedRef.current = safeFeed;
    setLiveFeed(safeFeed);

    if (packet.screen === "play" && screenRef.current !== "play") {
      screenRef.current = "play";
      setScreen("play");
      setIsTourOpen(false);
    } else if (packet.screen === "setup" && screenRef.current !== "setup") {
      screenRef.current = "setup";
      setScreen("setup");
    }

    if (packet.spinEvent.nonce > lastGuestSpinNonceRef.current) {
      lastGuestSpinNonceRef.current = packet.spinEvent.nonce;
      spinEventRef.current = packet.spinEvent;
      if (packet.spinEvent.isSpinning) {
        setWinnerGlowSliceId(null);
        setWinnerAskerGlowSliceId(null);
        setIsSpinning(true);
        setSpinNonce(packet.spinEvent.nonce);
      } else {
        setIsSpinning(false);
      }
    } else if (packet.spinEvent.nonce === lastGuestSpinNonceRef.current) {
      spinEventRef.current = packet.spinEvent;
      if (!packet.spinEvent.isSpinning) {
        setIsSpinning(false);
      }
    }
  }, [myClientId]);

  const connectToRoom = useCallback(
    (
      rawCode: string,
      displayName: string,
      gender: GenderOption,
      spectator: boolean,
      asCreator: boolean
    ) => {
      const eng = engineRef.current;
      if (!eng) return;

      if (roomClientRef.current) {
        void roomClientRef.current.disconnect();
        roomClientRef.current = null;
      }
      for (const timerId of departTimersRef.current.values()) {
        window.clearTimeout(timerId);
      }
      departTimersRef.current.clear();
      if (noHostTimerRef.current !== null) {
        window.clearTimeout(noHostTimerRef.current);
        noHostTimerRef.current = null;
      }
      actionLimiterRef.current.reset();
      chatLimiterRef.current.reset();
      reactionLimiterRef.current.reset();
      setPrivateKingSlip(null);
      setPrivateCarrotPeek(null);

      const code = normalizeRoomCode(rawCode);
      const cleanName = sanitizeText(displayName, 20) || "Player";
      const joinedAt = asCreator ? Date.now() - 1000 : Date.now();
      joinedAtRef.current = joinedAt;
      syncVersionRef.current = 0;
      lastAppliedVersionRef.current = 0;
      lastGuestSpinNonceRef.current = 0;
      spinEventRef.current = { ...INITIAL_SPIN_EVENT };
      liveVotesRef.current = { ...EMPTY_LIVE_VOTES };
      setLiveVotes({ ...EMPTY_LIVE_VOTES });
      setRoundSummary(null);
      roundSummaryRef.current = null;
      setHostOverrideActive(false);
      hostOverrideRef.current = false;
      setRoomError("");

      myDisplayNameRef.current = cleanName;
      myGenderRef.current = gender;
      isSpectatorRef.current = spectator;
      setMyDisplayName(cleanName);
      setMyGender(gender);
      setIsSpectator(spectator);
      roomCodeRef.current = code;
      setRoomCode(code);

      if (asCreator) {
        // Start a clean room roster with the creator seated first
        const existingPlayers = [...eng.getSnapshot().players];
        for (const p of existingPlayers) {
          eng.removePlayer(p.id);
        }
        const added = eng.addPlayer(cleanName, gender);
        const initialMap: Record<string, string> =
          added.ok && added.player ? { [myClientId]: added.player.id } : {};
        clientToPlayerRef.current = initialMap;
        setClientToPlayer(initialMap);
        hostClientIdRef.current = myClientId;
        setHostClientId(myClientId);
        liveFeedRef.current = [];
        setLiveFeed([]);
        appendFeedEntry("system", cleanName, `Opened live room ${code}`);
        setSnapshot(eng.getSnapshot());
      } else {
        hostClientIdRef.current = null;
        setHostClientId(null);
        clientToPlayerRef.current = {};
        setClientToPlayer({});
        liveFeedRef.current = [];
        setLiveFeed([]);
        appendFeedEntry("system", cleanName, `Connecting to room ${code}...`);
      }

      const member: RoomPresenceMember = {
        clientId: myClientId,
        name: cleanName,
        gender,
        joinedAt,
        isSpectator: spectator
      };

      const handle = connectRoomClient(code, member, {
        onStatusChange: (status, err) => {
          setRoomStatus(status);
          if (err) setRoomError(err);
          else if (status === "connected") setRoomError("");
        },
        onPresenceChange: members => {
          const sanitizedMembers = members.map(m => ({
            ...m,
            name: sanitizeText(m.name, 20) || "Player"
          }));
          roomMembersRef.current = sanitizedMembers;
          setRoomMembers(sanitizedMembers);

          if (!asCreator && sanitizedMembers.some(m => m.clientId !== myClientId)) {
            if (noHostTimerRef.current !== null) {
              window.clearTimeout(noHostTimerRef.current);
              noHostTimerRef.current = null;
            }
          }

          const prevHost = hostClientIdRef.current;
          const elected = electHostClientId(sanitizedMembers, prevHost);
          // A joining Guest must never self-elect as Host during the initial Presence handshake
          // before the existing Host's Presence arrives. Failover still promotes whenever prevHost !== null.
          const allowElection = Boolean(
            elected &&
              elected !== prevHost &&
              (asCreator || prevHost !== null || elected !== myClientId)
          );
          if (allowElection && elected) {
            hostClientIdRef.current = elected;
            setHostClientId(elected);
            if (elected === myClientId && prevHost !== null) {
              // If failover occurred mid-redacted secret round, cleanly reset that sub-round
              const snap = engineRef.current?.getSnapshot();
              if (
                engineRef.current &&
                snap &&
                ((snap.gameMode === "carrot-in-a-box" &&
                  snap.carrotState &&
                  snap.carrotState.phase !== "idle" &&
                  !snap.carrotState.carrotInitialBox) ||
                  (snap.gameMode === "kings-game" && snap.kingsState?.phase === "draw"))
              ) {
                engineRef.current.setGameMode(snap.gameMode);
                setSnapshot(engineRef.current.getSnapshot());
              }
              appendFeedEntry(
                "system",
                myDisplayNameRef.current || "Host",
                "Previous Host disconnected. You are now the Host."
              );
              broadcastRoomState();
            }
          }

          if (hostClientIdRef.current === myClientId) {
            const onlineIds = new Set(sanitizedMembers.map(m => m.clientId));
            let changed = false;

            for (const m of sanitizedMembers) {
              // Cancel any pending disconnect grace timer if this client reconnected
              const pendingTimer = departTimersRef.current.get(m.clientId);
              if (pendingTimer !== undefined) {
                window.clearTimeout(pendingTimer);
                departTimersRef.current.delete(m.clientId);
              }

              if (!m.isSpectator && !clientToPlayerRef.current[m.clientId]) {
                if (ensurePlayerForMember(m)) {
                  changed = true;
                }
              } else if (
                m.isSpectator &&
                clientToPlayerRef.current[m.clientId] &&
                screenRef.current === "setup"
              ) {
                const pid = clientToPlayerRef.current[m.clientId];
                if (pid) engineRef.current?.removePlayer(pid);
                const nextMap = { ...clientToPlayerRef.current };
                delete nextMap[m.clientId];
                clientToPlayerRef.current = nextMap;
                setClientToPlayer(nextMap);
                changed = true;
              }
            }

            // Clean up players whose device left Presence (immediately in Setup, 4s grace in Play)
            for (const boundClientId of Object.keys(clientToPlayerRef.current)) {
              if (boundClientId === myClientId || onlineIds.has(boundClientId)) continue;
              if (screenRef.current === "setup") {
                removeDepartedPlayer(boundClientId, "disconnected");
              } else if (!departTimersRef.current.has(boundClientId)) {
                const timerId = window.setTimeout(() => {
                  departTimersRef.current.delete(boundClientId);
                  if (!roomMembersRef.current.some(m => m.clientId === boundClientId)) {
                    removeDepartedPlayer(boundClientId, "disconnected");
                  }
                }, 4000);
                departTimersRef.current.set(boundClientId, timerId);
              }
            }

            if (changed && engineRef.current) {
              setSnapshot(engineRef.current.getSnapshot());
              broadcastRoomState();
            }
          }
        },
        onSyncPacket: packet => {
          applyIncomingSyncPacket(packet);
        },
        onPrivateSecret: (secret: PrivateSecretPacket) => {
          if (!secret || secret.targetClientId !== myClientId) return;
          if (secret.kind === "carrot-peek") {
            setPrivateCarrotPeek({
              duelNumber: secret.duelNumber,
              blufferHasCarrot: Boolean(secret.blufferHasCarrot)
            });
          } else if (secret.kind === "king-slip") {
            setPrivateKingSlip({
              decreeNumber: secret.decreeNumber,
              slipId: secret.slipId,
              role: secret.role === "king" ? "king" : "number",
              secretNumber: typeof secret.secretNumber === "number" ? secret.secretNumber : null
            });
          }
        },
        onClientAction: envelope => {
          if (hostClientIdRef.current !== myClientId) return;
          if (!envelope || typeof envelope !== "object" || typeof envelope.clientId !== "string") {
            return;
          }
          // Block spoofed Host impersonation over network broadcast
          if (envelope.clientId === myClientId) return;
          if (!validateClientAction(envelope.action)) return;
          if (!actionLimiterRef.current.allow(envelope.clientId)) return;

          const verifiedMember = roomMembersRef.current.find(m => m.clientId === envelope.clientId);
          const isBoundLeaver =
            envelope.action.type === "leave-room" &&
            Boolean(clientToPlayerRef.current[envelope.clientId]);
          if (!verifiedMember && !isBoundLeaver) return;

          handleAuthoritativeActionRef.current({
            clientId: envelope.clientId,
            senderName: verifiedMember ? sanitizeText(verifiedMember.name, 20) || "Player" : "Player",
            action: envelope.action
          });
        },
        onChatMessage: entry => {
          if (!entry || typeof entry !== "object") return;
          const senderCid =
            typeof entry.senderClientId === "string" ? entry.senderClientId : "";
          const verifiedMember = senderCid
            ? roomMembersRef.current.find(m => m.clientId === senderCid)
            : null;
          if (senderCid && !verifiedMember) return;
          const limiterKey = senderCid || "anon-chat";
          if (!chatLimiterRef.current.allow(limiterKey)) return;

          const cleanText = sanitizeText(entry.text, 140);
          if (!cleanText) return;
          const safeId =
            typeof entry.id === "string" && entry.id.length <= 48
              ? entry.id
              : `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          if (liveFeedRef.current.some(item => item.id === safeId)) return;

          const safeEntry: LiveFeedEntry = {
            id: safeId,
            kind: "chat",
            senderName: verifiedMember
              ? sanitizeText(verifiedMember.name, 20) || "Player"
              : sanitizeText(entry.senderName, 20) || "Player",
            senderClientId: senderCid || undefined,
            text: cleanText,
            timestamp: typeof entry.timestamp === "number" ? entry.timestamp : Date.now()
          };
          const next = [...liveFeedRef.current.slice(-39), safeEntry];
          liveFeedRef.current = next;
          setLiveFeed(next);
          if (hostClientIdRef.current === myClientId) {
            broadcastRoomState();
          }
        },
        onReaction: reaction => {
          if (!reaction || typeof reaction !== "object") return;
          if (!isValidReactionCode(reaction.code)) return;
          const senderCid =
            typeof reaction.senderClientId === "string" ? reaction.senderClientId : "";
          const verifiedMember = senderCid
            ? roomMembersRef.current.find(m => m.clientId === senderCid)
            : null;
          if (senderCid && !verifiedMember) return;
          const limiterKey = senderCid || "anon-rx";
          if (!reactionLimiterRef.current.allow(limiterKey)) return;

          const opt = REACTION_OPTIONS.find(r => r.code === reaction.code);
          if (!opt) return;
          pushFloatingReaction({
            id:
              typeof reaction.id === "string" && reaction.id.length <= 48
                ? reaction.id
                : `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            code: opt.code,
            label: opt.label,
            senderName: verifiedMember
              ? sanitizeText(verifiedMember.name, 20) || "Player"
              : sanitizeText(reaction.senderName, 20) || "Player",
            senderClientId: senderCid || undefined,
            createdAt: Date.now()
          });
        },
        onRequestSync: () => {
          if (hostClientIdRef.current === myClientId) {
            broadcastRoomState();
          }
        }
      });

      roomClientRef.current = handle;
      setRoomTransport(handle.transport);

      if (!asCreator) {
        noHostTimerRef.current = window.setTimeout(() => {
          if (roomCodeRef.current === code && hostClientIdRef.current === null) {
            setRoomError(
              `No active Host found for room ${code} yet. Double-check the 6-character code or wait for the Host to create it.`
            );
          }
        }, 4500);
        void handle.requestSync(myClientId);
        if (!spectator) {
          void handle.sendClientAction({
            clientId: myClientId,
            senderName: cleanName,
            action: { type: "join-as-player", name: cleanName, gender }
          });
        }
      }
    },
    [
      myClientId,
      appendFeedEntry,
      broadcastRoomState,
      ensurePlayerForMember,
      removeDepartedPlayer,
      applyIncomingSyncPacket,
      pushFloatingReaction
    ]
  );

  const handleCreateRoom = (name: string, gender: GenderOption) => {
    const clean = name.trim();
    if (!clean) return { ok: false, error: "Enter your name first." };
    const code = generateRoomCode();
    connectToRoom(code, clean, gender, false, true);
    soundEngine.playCardDeal();
    return { ok: true, error: "" };
  };

  const handleJoinRoom = (
    rawCode: string,
    name: string,
    gender: GenderOption,
    asSpectator: boolean
  ) => {
    const cleanCode = normalizeRoomCode(rawCode);
    const cleanName = name.trim();
    if (cleanCode.length < 4) return { ok: false, error: "Enter a 6-character room code." };
    if (!cleanName) return { ok: false, error: "Enter your name first." };
    connectToRoom(cleanCode, cleanName, gender, asSpectator, false);
    soundEngine.playCardDeal();
    return { ok: true, error: "" };
  };

  const handleLeaveRoom = () => {
    const activeClient = roomClientRef.current;
    const wasGuest = Boolean(roomCodeRef.current && hostClientIdRef.current !== myClientId);
    if (activeClient) {
      roomClientRef.current = null;
      if (wasGuest) {
        // Notify Host explicitly so our name tag & seat are removed immediately
        void activeClient
          .sendClientAction({
            clientId: myClientId,
            senderName: myDisplayNameRef.current || "Player",
            action: { type: "leave-room" }
          })
          .finally(() => {
            void activeClient.disconnect();
          });
      } else {
        void activeClient.disconnect();
      }
    }
    for (const timerId of departTimersRef.current.values()) {
      window.clearTimeout(timerId);
    }
    departTimersRef.current.clear();
    if (noHostTimerRef.current !== null) {
      window.clearTimeout(noHostTimerRef.current);
      noHostTimerRef.current = null;
    }

    roomCodeRef.current = null;
    hostClientIdRef.current = null;
    roomMembersRef.current = [];
    clientToPlayerRef.current = {};
    hostOverrideRef.current = false;
    liveVotesRef.current = { ...EMPTY_LIVE_VOTES };
    liveFeedRef.current = [];
    spinEventRef.current = { ...INITIAL_SPIN_EVENT };
    lastAppliedVersionRef.current = 0;
    lastGuestSpinNonceRef.current = 0;
    setRoomCode(null);
    setRoomStatus("disconnected");
    setRoomError("");
    setRoomTransport(null);
    setRoomMembers([]);
    setHostClientId(null);
    setClientToPlayer({});
    setHostOverrideActive(false);
    setIsSpectator(false);
    setLiveVotes({ ...EMPTY_LIVE_VOTES });
    setLiveFeed([]);
    setRoundSummary(null);
    setPrivateKingSlip(null);
    setPrivateCarrotPeek(null);

    // Clear the departed room's players locally and return cleanly to Setup
    const eng = engineRef.current;
    if (eng) {
      for (const p of [...eng.getSnapshot().players]) {
        eng.removePlayer(p.id);
      }
      const saved = readStorage();
      if (saved) {
        eng.hydratePrefs(saved);
      }
      setSnapshot(eng.getSnapshot());
    }
    if (screenRef.current === "play") {
      screenRef.current = "setup";
      setScreen("setup");
    }

    if (typeof window !== "undefined" && window.location.search.includes("room=")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("room");
      window.history.replaceState({}, "", url.toString());
    }
    soundEngine.playCardDeal();
  };

  const handleToggleSpectator = (asSpectator: boolean) => {
    isSpectatorRef.current = asSpectator;
    setIsSpectator(asSpectator);
    const client = roomClientRef.current;
    if (!client) return;
    void client.updatePresence({
      clientId: myClientId,
      name: myDisplayNameRef.current || "Player",
      gender: myGenderRef.current,
      joinedAt: joinedAtRef.current,
      isSpectator: asSpectator
    });
    const envelope: ClientActionEnvelope = {
      clientId: myClientId,
      senderName: myDisplayNameRef.current || "Player",
      action: asSpectator
        ? { type: "become-spectator" }
        : {
            type: "join-as-player",
            name: myDisplayNameRef.current || "Player",
            gender: myGenderRef.current
          }
    };
    if (hostClientIdRef.current === myClientId) {
      handleAuthoritativeActionRef.current(envelope);
    } else {
      void client.sendClientAction(envelope);
    }
  };

  const handleToggleHostOverride = () => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const next = !hostOverrideRef.current;
    hostOverrideRef.current = next;
    setHostOverrideActive(next);
    appendFeedEntry(
      "system",
      myDisplayNameRef.current || "Host",
      next ? "Enabled Host override for all controls" : "Returned to turn-aware player controls"
    );
    broadcastRoomState();
  };

  const handleSendChat = (text: string) => {
    const clean = sanitizeText(text, 140);
    if (!clean || !roomClientRef.current) return;
    if (!chatLimiterRef.current.allow(myClientId)) return;
    const entry: LiveFeedEntry = {
      ...appendFeedEntry("chat", myDisplayNameRef.current || "Player", clean),
      senderClientId: myClientId
    };
    void roomClientRef.current.sendChat(entry);
    if (hostClientIdRef.current === myClientId) {
      broadcastRoomState();
    }
  };

  const handleSendReaction = (code: ReactionCode) => {
    if (!isValidReactionCode(code)) return;
    if (!reactionLimiterRef.current.allow(myClientId)) return;
    const opt = REACTION_OPTIONS.find(r => r.code === code);
    if (!opt) return;
    const reaction: FloatingReaction = {
      id: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      code,
      label: opt.label,
      senderName: myDisplayNameRef.current || "Player",
      senderClientId: myClientId,
      createdAt: Date.now()
    };
    pushFloatingReaction(reaction);
    if (roomClientRef.current) {
      void roomClientRef.current.sendReaction(reaction);
    }
  };

  const dispatchAction = useCallback(
    (action: ClientAction, runLocal: () => void) => {
      if (!roomCodeRef.current) {
        runLocal();
        return;
      }
      const eng = engineRef.current;
      if (!eng) return;
      const envelope: ClientActionEnvelope = {
        clientId: myClientId,
        senderName: myDisplayNameRef.current || (hostClientIdRef.current === myClientId ? "Host" : "Player"),
        action
      };
      if (hostClientIdRef.current === myClientId) {
        handleAuthoritativeActionRef.current(envelope);
        return;
      }
      const allowed = canClientPerformAction(
        myClientId,
        action,
        eng.getSnapshot(),
        clientToPlayerRef.current,
        hostClientIdRef.current,
        hostOverrideRef.current
      );
      if (allowed) {
        void roomClientRef.current?.sendClientAction(envelope);
      }
    },
    [myClientId]
  );

  const handleCastOnlineVote = (choice: keyof VoteCounts) => {
    dispatchAction({ type: "cast-vote", choice }, () => {});
  };

  const handleRevealOnlineVote = () => {
    dispatchAction({ type: "reveal-vote" }, () => {});
  };

  const handleSelectGameMode = (mode: GameMode) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setGameMode(mode);
    setReshuffleMessage("");
    setWinnerGlowSliceId(null);
    setWinnerAskerGlowSliceId(null);
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("system", myDisplayNameRef.current || "Host", `Switched mode to ${mode.replace(/-/g, " ")}`);
    }
    syncState();

    if (
      screen === "play" &&
      ((mode === "truth-or-dare" && !todTourCompleted) ||
        (mode === "kings-game" && !kingsTourCompleted) ||
        (mode === "carrot-in-a-box" && !carrotTourCompleted) ||
        (mode === "sing-with-a-twist" && !singTourCompleted) ||
        (mode === "the-impressionalist" && !impressionTourCompleted))
    ) {
      if (tourTimerRef.current !== null) {
        window.clearTimeout(tourTimerRef.current);
      }
      tourTimerRef.current = window.setTimeout(() => {
        setIsTourOpen(true);
        tourTimerRef.current = null;
      }, 450);
    }
  };

  const handleAddPlayer = (name: string, gender: string) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) {
      return { ok: false, error: "Only the Host can add extra seats." };
    }
    const eng = engineRef.current;
    if (!eng) return { ok: false, error: "Game is still loading." };
    const res = eng.addPlayer(name, gender);
    if (res.ok) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current && res.player) {
        appendFeedEntry("system", myDisplayNameRef.current || "Host", `Added seat for ${res.player.name}`);
      }
      syncState();
    }
    return { ok: res.ok, error: res.error };
  };

  const handleRemovePlayer = (playerId: string) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    eng.removePlayer(playerId);
    if (roomCodeRef.current) {
      const nextMap = { ...clientToPlayerRef.current };
      for (const [cid, pid] of Object.entries(nextMap)) {
        if (pid === playerId) delete nextMap[cid];
      }
      clientToPlayerRef.current = nextMap;
      setClientToPlayer(nextMap);
    }
    syncState();
  };

  const handleSelectLevel = (level: IntensityLevel) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setLevel(level);
    syncState();
  };

  const handleUpdateFunModes = (patch: Partial<FunModesConfig>) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setFunModes(patch);
    syncState();
  };

  const execSpin = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    const res = eng.spinWheel();
    if (!res.ok) return;

    if (glowTimerRef.current !== null) {
      window.clearTimeout(glowTimerRef.current);
      glowTimerRef.current = null;
    }
    if (askerGlowTimerRef.current !== null) {
      window.clearTimeout(askerGlowTimerRef.current);
      askerGlowTimerRef.current = null;
    }
    setWinnerGlowSliceId(null);
    setWinnerAskerGlowSliceId(null);
    pendingSpinRef.current = res;
    setReshuffleMessage("");
    const nextNonce = spinEventRef.current.nonce + 1;
    const nextSnap = eng.getSnapshot();
    spinEventRef.current = {
      nonce: nextNonce,
      wheelRotation: nextSnap.wheelRotation,
      innerWheelRotation: nextSnap.innerWheelRotation,
      isSpinning: true,
      winnerSliceId: res.winnerSlice?.id ?? null,
      askerSliceId: res.askerSlice?.id ?? null,
      startedAt: Date.now()
    };
    setIsSpinning(true);
    setSpinNonce(nextNonce);
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || myDisplayNameRef.current || "Host", "Spun the wheel!");
    }
    syncState();
  };

  const handleSpinClick = () => {
    dispatchAction({ type: "spin" }, () => execSpin());
  };

  const handleInnerSpinComplete = useCallback(() => {
    const askerSliceId = pendingSpinRef.current?.askerSlice?.id ?? spinEventRef.current.askerSliceId;
    if (!askerSliceId) return;
    setWinnerAskerGlowSliceId(askerSliceId);
    soundEngine.playCardDeal();
    if (askerGlowTimerRef.current !== null) {
      window.clearTimeout(askerGlowTimerRef.current);
    }
    askerGlowTimerRef.current = window.setTimeout(() => {
      setWinnerAskerGlowSliceId(null);
    }, 1500);
  }, []);

  const handleSpinComplete = useCallback(() => {
    setIsSpinning(false);

    // Guest devices finish their synchronized wheel animation without mutating engine state
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) {
      const winnerId = spinEventRef.current.winnerSliceId;
      if (winnerId) {
        setWinnerGlowSliceId(winnerId);
        glowTimerRef.current = window.setTimeout(() => {
          setWinnerGlowSliceId(null);
        }, 1050);
      }
      const snap = engineRef.current?.getSnapshot();
      if (snap?.wildcardState && snap.wildcardState.phase === "sealed") {
        soundEngine.playCasinoDeal();
      } else {
        soundEngine.playWinChime();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
      }
      return;
    }

    const spin = pendingSpinRef.current;
    pendingSpinRef.current = null;
    spinEventRef.current = { ...spinEventRef.current, isSpinning: false };

    if (spin && spin.winnerSlice) {
      setWinnerGlowSliceId(spin.winnerSlice.id);
      glowTimerRef.current = window.setTimeout(() => {
        setWinnerGlowSliceId(null);
      }, 1050);

      if (spin.reshuffled && spin.question) {
        setReshuffleMessage(
          `All ${spin.question.level} questions were played. Deck reshuffled (${spin.total} ready).`
        );
      }

      let feedSummary = "";
      if (spin.pickedSecretNumber) {
        setLiveAnnouncement(
          `Secret Numbers Wheel landed on Number ${spin.pickedSecretNumber}.`
        );
        feedSummary = `Wheel picked secret #${spin.pickedSecretNumber}`;
      } else if (spin.asker && spin.winner) {
        if (engineRef.current?.getSnapshot().gameMode === "carrot-in-a-box") {
          setLiveAnnouncement(
            `${spin.asker.name} is the Bluffer and ${spin.winner.name} is the Swapper. Pass the screen to ${spin.asker.name} to peek privately.`
          );
          feedSummary = `Bluffer: ${spin.asker.name} vs Swapper: ${spin.winner.name}`;
        } else {
          setLiveAnnouncement(
            `${spin.asker.name} asks ${spin.winner.name}. ${spin.winner.name}, choose Truth or Dare.`
          );
          feedSummary = `${spin.asker.name} asks ${spin.winner.name}`;
        }
      } else if (spin.wildcardCard && spin.winner) {
        setLiveAnnouncement(
          spin.wildcardSlot === "doom"
            ? `${spin.winner.name} landed on the Obsidian Card of Doom! Tap the face-down card to flip and reveal.`
            : spin.wildcardSlot === "jackpot"
              ? `${spin.winner.name} hit the Royal Sapphire Jackpot Vault! Tap the face-down platinum card to reveal.`
              : `${spin.winner.name} landed on a Casino Wild Card! Tap the face-down foil card to flip and reveal.`
        );
        feedSummary =
          spin.wildcardSlot === "doom"
            ? `${spin.winner.name} landed on the Card of Doom!`
            : spin.wildcardSlot === "jackpot"
              ? `${spin.winner.name} hit the Royal Jackpot Vault!`
              : `${spin.winner.name} hit a Casino Wild Card!`;
        soundEngine.playCasinoDeal();
      } else if (spin.wildcardKind === "pass-to-friend" && spin.pendingPassFrom) {
        setLiveAnnouncement(
          `Wildcard: Pass to a Friend. ${spin.pendingPassFrom.name} chooses who answers next.`
        );
        feedSummary = `${spin.pendingPassFrom.name} drew Pass to a Friend`;
      } else if (spin.wildcardKind === "group-question" && spin.question) {
        setLiveAnnouncement(
          `Wildcard: Group Question. Everyone answers: ${spin.question.text}`
        );
        feedSummary = "Group Question for the whole room!";
      } else if (spin.challenge && spin.winner) {
        setLiveAnnouncement(
          `Wheel landed on ${spin.winner.name}. Bonus challenge, ${spin.challenge.category}: ${spin.challenge.text}`
        );
        feedSummary = `${spin.winner.name} drew a Bonus Challenge`;
      } else if (spin.winner && spin.question) {
        setLiveAnnouncement(
          `Wheel landed on ${spin.winner.name}. ${spin.question.level}, ${spin.question.category}: ${spin.question.text}`
        );
        feedSummary = `Landed on ${spin.winner.name} (${spin.question.level})`;
      } else if (spin.winner && engineRef.current?.getSnapshot().gameMode === "sing-with-a-twist") {
        setLiveAnnouncement(
          `${spin.winner.name} takes the mic! Pull the arcade slot lever to roll a song and a twist.`
        );
        feedSummary = `${spin.winner.name} grabbed the mic!`;
      } else if (
        spin.winner &&
        engineRef.current?.getSnapshot().gameMode === "the-impressionalist"
      ) {
        setLiveAnnouncement(
          `${spin.winner.name} steps onto the set! Snap the Movie Clapperboard to reveal your actor and iconic line.`
        );
        feedSummary = `${spin.winner.name} was cast on set!`;
      }
      if (roomCodeRef.current && feedSummary) {
        appendFeedEntry("action", "Wheel", feedSummary);
      }
      if (!spin.wildcardCard) {
        soundEngine.playWinChime();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
      }
    }
    syncState();
  }, [syncState, myClientId, appendFeedEntry]);

  const startGroupVote = (outcome: TurnOutcome) => {
    const eng = engineRef.current;
    if (!eng) return;
    pendingOutcomeRef.current = outcome;
    eng.beginGroupVote();
    const freshVotes: LiveVoteState = { active: true, revealed: false, votesByClient: {} };
    liveVotesRef.current = freshVotes;
    setLiveVotes(freshVotes);
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("system", "Group Vote", "Vote is open! Cast your reaction now.");
    }
    syncState();
  };

  const finishTurn = (outcome: TurnOutcome, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.completeTurn(outcome);
    liveVotesRef.current = { ...EMPTY_LIVE_VOTES };
    setLiveVotes({ ...EMPTY_LIVE_VOTES });
    soundEngine.playCardDeal();
    if (res.roundComplete) {
      soundEngine.playRoundComplete();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
      roundSummaryRef.current = res;
      setRoundSummary(res);
      if (roomCodeRef.current) {
        appendFeedEntry("system", "Round Complete", `Round ${res.roundNumber} finished! Badges awarded.`);
      }
    } else if (roomCodeRef.current && actorName) {
      appendFeedEntry("action", actorName, "Completed the turn");
    }
    syncState();
  };

  const execChooseTruthOrDare = (choice: TruthOrDareChoice, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.chooseTruthOrDare(choice)) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", `Chose ${choice.toUpperCase()}!`);
      }
      syncState();
    }
  };
  const handleChooseTruthOrDare = (choice: TruthOrDareChoice) => {
    dispatchAction({ type: "tod-choose", choice }, () => execChooseTruthOrDare(choice));
  };

  const execTruthOrDareCompleted = (choice: TruthOrDareChoice, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const snap = eng.getSnapshot();
    const outcome: TurnOutcome = choice === "dare" ? "dare-completed" : "truth-completed";
    if (snap.funModes.groupVote) {
      startGroupVote(outcome);
      return;
    }
    finishTurn(outcome, actorName);
  };
  const handleTruthOrDareCompleted = (choice: TruthOrDareChoice) => {
    dispatchAction({ type: "tod-complete", choice }, () => execTruthOrDareCompleted(choice));
  };

  const execPickKingSlip = (slipId: string, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.pickKingSlip(slipId);
    if (res.ok) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", "Picked a secret royal slip");
      }
      syncState();
    }
  };
  const handlePickKingSlip = (slipId: string) => {
    dispatchAction({ type: "king-pick-slip", slipId }, () => execPickKingSlip(slipId));
  };

  const execConfirmKingPeek = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.confirmKingSlipPeek();
    if (!res.ok) return;
    if (res.phase === "king-reveal" && res.king) {
      soundEngine.playWinChime();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
      setLiveAnnouncement(
        `${res.king.name} is the King! Everyone else keeps their secret number hidden.`
      );
      if (roomCodeRef.current) {
        appendFeedEntry("system", "King's Game", `${res.king.name} is crowned the King!`);
      }
    } else {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", "Memorized their secret slip");
      }
    }
    syncState();
  };
  const handleConfirmKingPeek = () => {
    dispatchAction({ type: "king-confirm-peek" }, () => execConfirmKingPeek());
  };

  const execEnterKingDecree = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.enterKingDecree()) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "King", "Opened the Royal Decree");
      }
      syncState();
    }
  };
  const handleEnterKingDecree = () => {
    dispatchAction({ type: "king-enter-decree" }, () => execEnterKingDecree());
  };

  const execToggleKingNumber = (secretNumber: number) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    if (eng.toggleCalledNumber(secretNumber)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };
  const handleToggleKingNumber = (secretNumber: number) => {
    dispatchAction({ type: "king-toggle-num", secretNumber }, () => execToggleKingNumber(secretNumber));
  };

  const execDrawKingDareSpark = () => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.drawKingDareSpark();
    soundEngine.playCardDeal();
    syncState();
  };
  const handleDrawKingDareSpark = () => {
    dispatchAction({ type: "king-dare-spark" }, () => execDrawKingDareSpark());
  };

  const execClearKingDareSpark = () => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.clearKingDareSpark();
    syncState();
  };
  const handleClearKingDareSpark = () => {
    dispatchAction({ type: "king-clear-spark" }, () => execClearKingDareSpark());
  };

  const execRevealCalledNumbers = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    const res = eng.revealCalledNumbers();
    if (!res.ok) return;
    soundEngine.playWinChime();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    const summary = res.revealedPlayers
      .map(r => `Number ${r.number} is ${r.player.name}`)
      .join(", ");
    setLiveAnnouncement(`Revealed subjects: ${summary}.`);
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "King", `Revealed: ${summary}`);
    }
    syncState();
  };
  const handleRevealCalledNumbers = () => {
    dispatchAction({ type: "king-reveal" }, () => execRevealCalledNumbers());
  };

  const execKingDareCompleted = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("king-completed");
      return;
    }
    finishTurn("king-completed", actorName);
  };
  const handleKingDareCompleted = () => {
    dispatchAction({ type: "king-complete" }, () => execKingDareCompleted());
  };

  const execSetCarrotTimerSeconds = (seconds: CarrotTimerSeconds) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setCarrotTimerSeconds(seconds);
    soundEngine.playCardDeal();
    syncState();
  };
  const handleSetCarrotTimerSeconds = (seconds: CarrotTimerSeconds) => {
    if (screenRef.current === "setup") {
      if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
      execSetCarrotTimerSeconds(seconds);
      return;
    }
    dispatchAction({ type: "carrot-timer", seconds }, () => execSetCarrotTimerSeconds(seconds));
  };

  const handleSelectPenaltySpice = (spice: PenaltySpice) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPenaltySpice(spice);
    soundEngine.playCardDeal();
    syncState();
  };

  const handleSelectPlaySetting = (setting: PlaySetting) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPlaySetting(setting);
    soundEngine.playCardDeal();
    syncState();
  };

  const execOpenCarrotPeek = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.openCarrotPeek()) {
      soundEngine.playLidPop();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Bluffer", "Peeked privately inside Box A");
      }
      syncState();
    }
  };
  const handleOpenCarrotPeek = () => {
    dispatchAction({ type: "carrot-peek-open" }, () => execOpenCarrotPeek());
  };

  const execCloseCarrotPeek = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.closeCarrotPeek()) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Bluffer", "Sealed Box A! Bluff Clock started.");
      }
      syncState();
    }
  };
  const handleCloseCarrotPeek = () => {
    dispatchAction({ type: "carrot-peek-close" }, () => execCloseCarrotPeek());
  };

  const execDrawCarrotBluffSpark = (role: "bluffer" | "swapper") => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.drawCarrotBluffSpark(role)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };
  const handleDrawCarrotBluffSpark = (role: "bluffer" | "swapper") => {
    dispatchAction({ type: "carrot-bluff-spark", role }, () => execDrawCarrotBluffSpark(role));
  };

  const execClearCarrotBluffSpark = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.clearCarrotBluffSpark();
    syncState();
  };
  const handleClearCarrotBluffSpark = () => {
    dispatchAction({ type: "carrot-clear-spark" }, () => execClearCarrotBluffSpark());
  };

  const execToggleCarrotSwap = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.toggleCarrotSwap();
    if (!res.ok) return;
    soundEngine.playCardDeal();
    setLiveAnnouncement(
      res.boxesSwapped
        ? "Sealed boxes swapped. Clock is still running."
        : "Sealed boxes swapped back to original seats. Clock is still running."
    );
    if (roomCodeRef.current) {
      appendFeedEntry(
        "action",
        actorName || "Swapper",
        res.boxesSwapped ? "Swapped the sealed boxes!" : "Swapped the boxes back!"
      );
    }
    syncState();
  };
  const handleToggleCarrotSwap = () => {
    dispatchAction({ type: "carrot-swap" }, () => execToggleCarrotSwap());
  };

  const execLockCarrotBoxes = useCallback(
    (reason: "timeout" | "early", actorName?: string) => {
      const eng = engineRef.current;
      if (!eng) return;
      const res = eng.lockCarrotBoxes();
      if (!res.ok) return;
      soundEngine.playLockChime();
      setLiveAnnouncement(
        `${reason === "timeout" ? "Time is up!" : "Boxes locked early!"} ${
          res.swapped ? "Final choice: Boxes swapped." : "Final choice: Original boxes kept."
        } Tap each sealed box to open and see who won.`
      );
      if (roomCodeRef.current) {
        appendFeedEntry(
          "action",
          actorName || "Clock",
          res.swapped ? "Locked boxes (SWAPPED)! Time to unbox." : "Locked boxes (KEPT)! Time to unbox."
        );
      }
      syncState();
    },
    [syncState, appendFeedEntry]
  );

  const handleLockCarrotBoxes = useCallback(
    (reason: "timeout" | "early") => {
      if (reason === "timeout" && roomCodeRef.current && hostClientIdRef.current !== myClientId) {
        return;
      }
      dispatchAction({ type: "carrot-lock", reason }, () => execLockCarrotBoxes(reason));
    },
    [dispatchAction, execLockCarrotBoxes, myClientId]
  );

  const execOpenCarrotBox = (owner: CarrotBoxOwner, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.openCarrotBox(owner);
    if (!res.ok) return;
    soundEngine.playLidPop();
    if (res.bothOpened) {
      soundEngine.playWinChime();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
      if (res.winner) {
        setLiveAnnouncement(`Both boxes opened! ${res.winner.name} wins the Carrot!`);
        if (roomCodeRef.current) {
          appendFeedEntry("action", res.winner.name, "Won the Carrot in a Box duel!");
        }
      }
    } else {
      setLiveAnnouncement(
        res.boxHadCarrot
          ? "Lid popped off: Carrot found! Pull off the remaining lid to finish the duel."
          : "Lid popped off: Empty box! Pull off the remaining lid to reveal the carrot."
      );
      if (roomCodeRef.current) {
        appendFeedEntry(
          "action",
          actorName || "Player",
          res.boxHadCarrot ? "Opened a box and found the CARROT!" : "Opened an EMPTY box!"
        );
      }
    }
    syncState();
  };
  const handleOpenCarrotBox = (owner: CarrotBoxOwner) => {
    dispatchAction({ type: "carrot-open-box", owner }, () => execOpenCarrotBox(owner));
  };

  const execOpenAllCarrotBoxes = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.openAllCarrotBoxes();
    if (!res.ok) return;
    soundEngine.playLidPop();
    soundEngine.playWinChime();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    if (res.winner) {
      setLiveAnnouncement(`Both boxes opened! ${res.winner.name} wins the Carrot!`);
      if (roomCodeRef.current) {
        appendFeedEntry("action", res.winner.name, "Won the Carrot in a Box duel!");
      }
    }
    syncState();
  };
  const handleOpenAllCarrotBoxes = () => {
    dispatchAction({ type: "carrot-open-all" }, () => execOpenAllCarrotBoxes());
  };

  const execDealCarrotForfeit = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng || !eng.getSnapshot().penaltiesEnabled) return;
    eng.drawPenalty();
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Player", "Drew an empty-box forfeit");
    }
    syncState();
  };
  const handleDealCarrotForfeit = () => {
    dispatchAction({ type: "carrot-forfeit" }, () => execDealCarrotForfeit());
  };

  const execContinueAfterCarrotReveal = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("carrot-completed");
      return;
    }
    finishTurn("carrot-completed", actorName);
  };
  const handleContinueAfterCarrotReveal = () => {
    dispatchAction({ type: "carrot-continue" }, () => execContinueAfterCarrotReveal());
  };

  const handleSelectSingVibe = (vibe: SingVibe) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.setSingVibe(vibe)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleAddCustomSong = (title: string, artist: string, youtubeInput = "") => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) {
      return { ok: false, error: "Only the Host can edit custom songs." };
    }
    const eng = engineRef.current;
    if (!eng) return { ok: false, error: "Game is still loading." };
    const res = eng.addCustomSong(title, artist, youtubeInput);
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
    return { ok: res.ok, error: res.error };
  };

  const handleToggleKaraokeAutoplay = () => {
    setKaraokeAutoplay(prev => !prev);
    soundEngine.playCardDeal();
  };

  const execOverrideSingYoutubeLink = (rawInput: string) => {
    const eng = engineRef.current;
    if (!eng) return { ok: false, error: "Game is still loading." };
    const res = eng.setCurrentSingYoutubeId(rawInput);
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
    return { ok: res.ok, error: res.error };
  };
  const handleOverrideSingYoutubeLink = (rawInput: string) => {
    if (!roomCodeRef.current || hostClientIdRef.current === myClientId) {
      return execOverrideSingYoutubeLink(rawInput);
    }
    dispatchAction({ type: "sing-override-yt", rawInput }, () => {});
    return { ok: true, error: "" };
  };

  const handleRemoveCustomSong = (songId: string) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.removeCustomSong(songId)) {
      syncState();
    }
  };

  const execPullSingLever = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.pullSingSlotLever();
    if (res.ok) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Singer", "Pulled the karaoke slot lever!");
      }
      syncState();
    }
  };
  const handlePullSingLever = () => {
    dispatchAction({ type: "sing-pull" }, () => execPullSingLever());
  };

  const execRerollSingSong = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.rerollSingSong();
    if (res.ok) {
      soundEngine.playCardDeal();
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Singer", "Used their free song re-roll!");
      }
      syncState();
    }
  };
  const handleRerollSingSong = () => {
    dispatchAction({ type: "sing-reroll" }, () => execRerollSingSong());
  };

  const execSingRollComplete = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const prevSnap = eng.getSnapshot();
    const wasBoth = prevSnap.singState?.lastRollScope === "both";
    if (!eng.finishSingSlotRoll()) return;
    const nextSnap = eng.getSnapshot();
    if (wasBoth) {
      setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    }
    if (nextSnap.singState?.currentSong && nextSnap.singState?.currentTwist) {
      setLiveAnnouncement(
        `Rolled ${nextSnap.singState.currentSong.title} by ${nextSnap.singState.currentSong.artist}. Twist: ${nextSnap.singState.currentTwist.title} - ${nextSnap.singState.currentTwist.text}`
      );
      if (roomCodeRef.current) {
        appendFeedEntry(
          "action",
          "Slot Machine",
          `Rolled "${nextSnap.singState.currentSong.title}" + Twist: ${nextSnap.singState.currentTwist.title}`
        );
      }
    }
    syncState();
  }, [syncState, appendFeedEntry]);

  const handleSingRollComplete = useCallback(() => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    execSingRollComplete();
  }, [execSingRollComplete, myClientId]);

  const execSingNailedIt = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("sing-completed");
      return;
    }
    finishTurn("sing-completed", actorName);
  };
  const handleSingNailedIt = () => {
    dispatchAction({ type: "sing-nailed" }, () => execSingNailedIt());
  };

  const handleSelectImpressionPack = (pack: ImpressionPack) => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.setImpressionPack(pack)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const execSnapClapper = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.snapClapperboard();
    if (!res.ok || !res.card) return;
    soundEngine.playClapperSnap();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    setLiveAnnouncement(
      `Action! Impersonate ${res.card.actor} as ${res.card.character} in ${res.card.work}. Line: ${res.card.line}`
    );
    if (roomCodeRef.current) {
      appendFeedEntry(
        "action",
        actorName || "Star",
        `Snapped the clapperboard: ${res.card.actor} (${res.card.work})`
      );
    }
    syncState();
  };
  const handleSnapClapper = () => {
    dispatchAction({ type: "imp-snap" }, () => execSnapClapper());
  };

  const execRecastImpression = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.recastImpression();
    if (!res.ok || !res.card) return;
    soundEngine.playClapperSnap();
    setLiveAnnouncement(
      `Re-cast! Impersonate ${res.card.actor} as ${res.card.character} in ${res.card.work}. Line: ${res.card.line}`
    );
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Star", `Re-cast to ${res.card.actor} (${res.card.work})`);
    }
    syncState();
  };
  const handleRecastImpression = () => {
    dispatchAction({ type: "imp-recast" }, () => execRecastImpression());
  };

  const execDrawDirectorTwist = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const twist = eng.drawDirectorTwist();
    if (!twist) return;
    soundEngine.playCardDeal();
    setLiveAnnouncement(`Director's Twist: ${twist.title}. ${twist.text}`);
    if (roomCodeRef.current) {
      appendFeedEntry("action", "Director", `Added twist: ${twist.title}`);
    }
    syncState();
  };
  const handleDrawDirectorTwist = () => {
    dispatchAction({ type: "imp-twist" }, () => execDrawDirectorTwist());
  };

  const execClearDirectorTwist = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.clearDirectorTwist();
    syncState();
  };
  const handleClearDirectorTwist = () => {
    dispatchAction({ type: "imp-clear-twist" }, () => execClearDirectorTwist());
  };

  const execImpressionOscarWorthy = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("impression-completed");
      return;
    }
    finishTurn("impression-completed", actorName);
  };
  const handleImpressionOscarWorthy = () => {
    dispatchAction({ type: "imp-oscar" }, () => execImpressionOscarWorthy());
  };

  const execAnswered = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("answered");
      return;
    }
    finishTurn("answered", actorName);
  };
  const handleAnswered = () => {
    dispatchAction({ type: "answered" }, () => execAnswered());
  };

  const execChallengeCompleted = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.getSnapshot().funModes.groupVote) {
      startGroupVote("challenge-completed");
      return;
    }
    finishTurn("challenge-completed", actorName);
  };
  const handleChallengeCompleted = () => {
    dispatchAction({ type: "challenge-done" }, () => execChallengeCompleted());
  };

  const execCompleteVote = (votes: VoteCounts) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.recordTurnVote(votes);
    finishTurn(pendingOutcomeRef.current);
  };
  const handleCompleteVote = (votes: VoteCounts) => {
    if (roomCodeRef.current) {
      dispatchAction({ type: "finish-vote" }, () => {});
      return;
    }
    execCompleteVote(votes);
  };

  const handleSkipVote = () => {
    dispatchAction({ type: "skip-vote" }, () => finishTurn(pendingOutcomeRef.current));
  };

  const execNextDoubleQuestion = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const draw = eng.advanceDoubleQuestion();
    if (draw.reshuffled && draw.question) {
      setReshuffleMessage(
        `All ${draw.question.level} questions were played. Deck reshuffled (${draw.total} ready).`
      );
    }
    soundEngine.playCardDeal();
    syncState();
  };
  const handleNextDoubleQuestion = () => {
    dispatchAction({ type: "next-double" }, () => execNextDoubleQuestion());
  };

  const execAssignPassedPlayer = (playerId: string, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.assignPassedPlayer(playerId);
    if (res.reshuffled && res.question) {
      setReshuffleMessage(
        `All ${res.question.level} questions were played. Deck reshuffled (${res.total} ready).`
      );
    }
    if (res.winner && res.question) {
      setLiveAnnouncement(
        `Passed to ${res.winner.name}. ${res.question.level}, ${res.question.category}: ${res.question.text}`
      );
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", `Passed the card to ${res.winner.name}`);
      }
    }
    soundEngine.playCardDeal();
    syncState();
  };
  const handleAssignPassedPlayer = (playerId: string) => {
    dispatchAction({ type: "assign-passed-player", targetPlayerId: playerId }, () =>
      execAssignPassedPlayer(playerId)
    );
  };

  const execFlipWildcard = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.flipWildcardCard();
    if (!res.ok || !res.card) return;
    if (res.card.tier === "doom") {
      soundEngine.playDoomSting();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "doom" }));
    } else if (res.card.tier === "jackpot") {
      soundEngine.playJackpotFanfare();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "jackpot" }));
    } else if (res.card.tier === "vip") {
      soundEngine.playCasinoJackpot();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "casino-gold" }));
    } else {
      soundEngine.playWildcardReveal();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    }
    setLiveAnnouncement(`Flipped ${res.card.title}! ${res.card.ruleText}`);
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Player", `Flipped ${res.card.title}!`);
    }
    syncState();
  };
  const handleFlipWildcard = () => {
    dispatchAction({ type: "flip-wildcard" }, () => execFlipWildcard());
  };

  const execResolveWildcard = (choice: "penalty" | "questions" = "penalty", actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.resolveWildcardCard(choice);
    if (!res.ok) return;
    if (res.draw?.reshuffled && res.draw.question) {
      setReshuffleMessage(
        `All ${res.draw.question.level} questions were played. Deck reshuffled (${res.draw.total} ready).`
      );
    }
    if (res.action === "completed" && res.turnResult) {
      soundEngine.playCasinoJackpot();
      if (res.turnResult.roundComplete) {
        soundEngine.playRoundComplete();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
        roundSummaryRef.current = res.turnResult;
        setRoundSummary(res.turnResult);
      }
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", "Claimed the Casino card!");
      }
      syncState();
      return;
    }
    soundEngine.playCardDeal();
    syncState();
  };
  const handleResolveWildcard = (choice: "penalty" | "questions" = "penalty") => {
    dispatchAction({ type: "resolve-wildcard", choice }, () => execResolveWildcard(choice));
  };

  const execAssignWildcardVictim = (targetPlayerId: string, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const targetName = eng.getSnapshot().players.find(p => p.id === targetPlayerId)?.name ?? "a player";
    const res = eng.assignWildcardVictim(targetPlayerId);
    if (!res.ok) return;
    if (res.draw?.reshuffled && res.draw.question) {
      setReshuffleMessage(
        `All ${res.draw.question.level} questions were played. Deck reshuffled (${res.draw.total} ready).`
      );
    }
    if (res.action === "completed" && res.turnResult) {
      soundEngine.playJackpotFanfare();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "jackpot" }));
      if (res.turnResult.roundComplete) {
        soundEngine.playRoundComplete();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
        roundSummaryRef.current = res.turnResult;
        setRoundSummary(res.turnResult);
      }
      if (roomCodeRef.current) {
        appendFeedEntry("action", actorName || "Player", `Used Jackpot power on ${targetName}!`);
      }
      syncState();
      return;
    }
    if (res.action === "penalty") {
      soundEngine.playDoomSting();
    } else {
      soundEngine.playCardDeal();
    }
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Player", `Targeted ${targetName}!`);
    }
    syncState();
  };
  const handleAssignWildcardVictim = (targetPlayerId: string) => {
    dispatchAction({ type: "assign-wildcard-victim", targetPlayerId }, () =>
      execAssignWildcardVictim(targetPlayerId)
    );
  };

  const execUseShield = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.useShieldOnWildcard();
    if (!res.ok || !res.turnResult) return;
    soundEngine.playShieldDeflect();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "casino-gold" }));
    setLiveAnnouncement(
      `${res.blockedPlayer?.name ?? "Player"} used a Golden Shield to block the card safely!`
    );
    if (res.turnResult.roundComplete) {
      soundEngine.playRoundComplete();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
      roundSummaryRef.current = res.turnResult;
      setRoundSummary(res.turnResult);
    }
    if (roomCodeRef.current) {
      appendFeedEntry(
        "action",
        res.blockedPlayer?.name ?? actorName ?? "Player",
        "Used a Golden Shield to block safely!"
      );
    }
    syncState();
  };
  const handleUseShield = () => {
    dispatchAction({ type: "use-shield" }, () => execUseShield());
  };

  const execUsePowerDeflect = (targetPlayerId: string, actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.usePowerDeflect(targetPlayerId);
    if (!res.ok) return;
    soundEngine.playShieldDeflect();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "jackpot" }));
    setLiveAnnouncement(
      `${res.fromPlayer?.name ?? "Player"} used a Power Deflect card to bounce this turn onto ${res.targetPlayer?.name ?? "a rival"}!`
    );
    if (roomCodeRef.current) {
      appendFeedEntry(
        "action",
        res.fromPlayer?.name ?? actorName ?? "Player",
        `Deflected the turn onto ${res.targetPlayer?.name ?? "a rival"}!`
      );
    }
    syncState();
  };
  const handleUsePowerDeflect = (targetPlayerId: string) => {
    dispatchAction({ type: "use-power-deflect", targetPlayerId }, () =>
      execUsePowerDeflect(targetPlayerId)
    );
  };

  const execNextMultiPenalty = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.advanceMultiPenalty();
    if (res.hasMore) {
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("penalty");
  };
  const handleNextMultiPenalty = () => {
    dispatchAction({ type: "next-penalty" }, () => execNextMultiPenalty());
  };

  const execCantAnswer = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (!eng.getSnapshot().penaltiesEnabled) {
      finishTurn("skipped", actorName);
      return;
    }
    eng.drawPenalty();
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Player", "Passed and drew a forfeit!");
    }
    syncState();
  };
  const handleCantAnswer = () => {
    dispatchAction({ type: "cant-answer" }, () => execCantAnswer());
  };

  const execNewQuestion = (actorName?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const draw = eng.drawQuestion();
    if (draw.reshuffled && draw.question) {
      setReshuffleMessage(
        `All ${draw.question.level} questions were played. Deck reshuffled (${draw.total} ready).`
      );
    } else {
      setReshuffleMessage("");
    }
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("action", actorName || "Player", "Drew a fresh question");
    }
    syncState();
  };
  const handleNewQuestion = () => {
    dispatchAction({ type: "new-question" }, () => execNewQuestion());
  };

  const execSwitchChallengeToQuestion = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const draw = eng.switchChallengeToQuestion();
    if (draw.reshuffled && draw.question) {
      setReshuffleMessage(
        `All ${draw.question.level} questions were played. Deck reshuffled (${draw.total} ready).`
      );
    }
    soundEngine.playCardDeal();
    syncState();
  };
  const handleSwitchChallengeToQuestion = () => {
    dispatchAction({ type: "switch-challenge" }, () => execSwitchChallengeToQuestion());
  };

  const execSwapPenalty = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.swapToSpokenPenalty();
    soundEngine.playCardDeal();
    syncState();
  };
  const handleSwapPenalty = () => {
    dispatchAction({ type: "swap-penalty" }, () => execSwapPenalty());
  };

  const execStartNextRound = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.startNextRound();
    roundSummaryRef.current = null;
    setRoundSummary(null);
    soundEngine.playCardDeal();
    if (roomCodeRef.current) {
      appendFeedEntry("system", myDisplayNameRef.current || "Host", `Started Round ${eng.getSnapshot().roundNumber}!`);
    }
    syncState();
  };
  const handleStartNextRound = () => {
    dispatchAction({ type: "next-round" }, () => execStartNextRound());
  };

  const handleRoundEditPlayers = () => {
    if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
    const eng = engineRef.current;
    if (!eng) return;
    eng.startNextRound();
    roundSummaryRef.current = null;
    setRoundSummary(null);
    screenRef.current = "setup";
    setScreen("setup");
    syncState();
  };

  const handlePenaltyDone = () => {
    dispatchAction({ type: "penalty-done" }, () => finishTurn("penalty"));
  };

  // Authoritative Host action executor for all online client actions
  handleAuthoritativeActionRef.current = (env: ClientActionEnvelope) => {
    const eng = engineRef.current;
    if (!eng || hostClientIdRef.current !== myClientId) return;
    const snap = eng.getSnapshot();
    const allowed = canClientPerformAction(
      env.clientId,
      env.action,
      snap,
      clientToPlayerRef.current,
      hostClientIdRef.current,
      hostOverrideRef.current
    );
    if (!allowed) return;

    const a = env.action;
    const actor = env.senderName || "Player";
    switch (a.type) {
      case "spin":
        execSpin(actor);
        break;
      case "flip-wildcard":
        execFlipWildcard(actor);
        break;
      case "resolve-wildcard":
        execResolveWildcard(a.choice ?? "penalty", actor);
        break;
      case "assign-wildcard-victim":
        execAssignWildcardVictim(a.targetPlayerId, actor);
        break;
      case "use-shield":
        execUseShield(actor);
        break;
      case "use-power-deflect":
        execUsePowerDeflect(a.targetPlayerId, actor);
        break;
      case "assign-passed-player":
        execAssignPassedPlayer(a.targetPlayerId, actor);
        break;
      case "answered":
        execAnswered(actor);
        break;
      case "next-double":
        execNextDoubleQuestion();
        break;
      case "cant-answer":
        execCantAnswer(actor);
        break;
      case "new-question":
        execNewQuestion(actor);
        break;
      case "challenge-done":
        execChallengeCompleted(actor);
        break;
      case "switch-challenge":
        execSwitchChallengeToQuestion();
        break;
      case "penalty-done":
        finishTurn("penalty", actor);
        break;
      case "next-penalty":
        execNextMultiPenalty();
        break;
      case "swap-penalty":
        execSwapPenalty();
        break;
      case "tod-choose":
        execChooseTruthOrDare(a.choice, actor);
        break;
      case "tod-complete":
        execTruthOrDareCompleted(a.choice, actor);
        break;
      case "king-pick-slip":
        execPickKingSlip(a.slipId, actor);
        break;
      case "king-confirm-peek":
        execConfirmKingPeek(actor);
        break;
      case "king-enter-decree":
        execEnterKingDecree(actor);
        break;
      case "king-toggle-num":
        execToggleKingNumber(a.secretNumber);
        break;
      case "king-dare-spark":
        execDrawKingDareSpark();
        break;
      case "king-clear-spark":
        execClearKingDareSpark();
        break;
      case "king-reveal":
        execRevealCalledNumbers(actor);
        break;
      case "king-complete":
        execKingDareCompleted(actor);
        break;
      case "carrot-timer":
        execSetCarrotTimerSeconds(a.seconds);
        break;
      case "carrot-peek-open":
        execOpenCarrotPeek(actor);
        break;
      case "carrot-peek-close":
        execCloseCarrotPeek(actor);
        break;
      case "carrot-bluff-spark":
        execDrawCarrotBluffSpark(a.role);
        break;
      case "carrot-clear-spark":
        execClearCarrotBluffSpark();
        break;
      case "carrot-swap":
        execToggleCarrotSwap(actor);
        break;
      case "carrot-lock":
        execLockCarrotBoxes(a.reason, actor);
        break;
      case "carrot-open-box":
        execOpenCarrotBox(a.owner, actor);
        break;
      case "carrot-open-all":
        execOpenAllCarrotBoxes();
        break;
      case "carrot-forfeit":
        execDealCarrotForfeit(actor);
        break;
      case "carrot-continue":
        execContinueAfterCarrotReveal(actor);
        break;
      case "sing-pull":
        execPullSingLever(actor);
        break;
      case "sing-roll-done":
        execSingRollComplete();
        break;
      case "sing-reroll":
        execRerollSingSong(actor);
        break;
      case "sing-override-yt":
        execOverrideSingYoutubeLink(a.rawInput);
        break;
      case "sing-nailed":
        execSingNailedIt(actor);
        break;
      case "imp-snap":
        execSnapClapper(actor);
        break;
      case "imp-recast":
        execRecastImpression(actor);
        break;
      case "imp-twist":
        execDrawDirectorTwist();
        break;
      case "imp-clear-twist":
        execClearDirectorTwist();
        break;
      case "imp-oscar":
        execImpressionOscarWorthy(actor);
        break;
      case "cast-vote": {
        if (!liveVotesRef.current.active || liveVotesRef.current.revealed) return;
        const nextVotes: LiveVoteState = {
          active: true,
          revealed: false,
          votesByClient: {
            ...liveVotesRef.current.votesByClient,
            [env.clientId]: a.choice
          }
        };
        liveVotesRef.current = nextVotes;
        setLiveVotes(nextVotes);
        soundEngine.playCardDeal();
        broadcastRoomState();
        break;
      }
      case "reveal-vote": {
        if (!liveVotesRef.current.active || liveVotesRef.current.revealed) return;
        const nextVotes: LiveVoteState = {
          ...liveVotesRef.current,
          revealed: true
        };
        liveVotesRef.current = nextVotes;
        setLiveVotes(nextVotes);
        soundEngine.playWinChime();
        const counts = aggregateLiveVotes(nextVotes);
        appendFeedEntry(
          "action",
          "Group Vote",
          `Tally: ${counts.loved} Loved, ${counts.interesting} Interesting, ${counts.wantMore} Want More`
        );
        broadcastRoomState();
        break;
      }
      case "finish-vote":
        execCompleteVote(aggregateLiveVotes(liveVotesRef.current));
        break;
      case "skip-vote":
        finishTurn(pendingOutcomeRef.current);
        break;
      case "next-round":
        execStartNextRound();
        break;
      case "join-as-player": {
        const added = ensurePlayerForMember({
          clientId: env.clientId,
          name: a.name,
          gender: a.gender,
          joinedAt: Date.now(),
          isSpectator: false
        });
        if (added) {
          setSnapshot(eng.getSnapshot());
          broadcastRoomState();
        }
        break;
      }
      case "become-spectator": {
        if (screenRef.current === "setup" && clientToPlayerRef.current[env.clientId]) {
          const pid = clientToPlayerRef.current[env.clientId];
          if (pid) eng.removePlayer(pid);
          const nextMap = { ...clientToPlayerRef.current };
          delete nextMap[env.clientId];
          clientToPlayerRef.current = nextMap;
          setClientToPlayer(nextMap);
          setSnapshot(eng.getSnapshot());
          broadcastRoomState();
        }
        break;
      }
      case "leave-room": {
        removeDepartedPlayer(env.clientId, "left");
        break;
      }
    }
  };

  // Derived multiplayer UI permissions & presence indicators
  const myPlayerId = isInRoom ? (clientToPlayer[myClientId] ?? null) : null;
  const hostPlayerId = isInRoom && hostClientId ? (clientToPlayer[hostClientId] ?? null) : null;
  const onlinePlayerIds: ReadonlySet<string> | null = isInRoom
    ? new Set(
        roomMembers
          .map(m => clientToPlayer[m.clientId])
          .filter((pid): pid is string => Boolean(pid))
      )
    : null;
  const activeTurnOwner = snapshot ? getActiveTurnOwner(snapshot) : null;
  const canSpinOnline =
    !isInRoom || !snapshot
      ? true
      : canClientPerformAction(
          myClientId,
          { type: "spin" },
          snapshot,
          clientToPlayer,
          hostClientId,
          hostOverrideActive
        );
  const canRevealVote =
    !isInRoom || !snapshot
      ? true
      : canClientPerformAction(
          myClientId,
          { type: "reveal-vote" },
          snapshot,
          clientToPlayer,
          hostClientId,
          hostOverrideActive
        );
  const canActOnCard = (() => {
    if (!isInRoom || !snapshot) return true;
    if (isRoomHost && hostOverrideActive) return true;
    if (snapshot.awaitingVote) return true;
    if (
      snapshot.gameMode === "carrot-in-a-box" &&
      snapshot.carrotState &&
      (snapshot.carrotState.phase === "bluff" || snapshot.carrotState.phase === "unbox")
    ) {
      if (
        myPlayerId &&
        (myPlayerId === snapshot.carrotState.blufferId ||
          myPlayerId === snapshot.carrotState.swapperId)
      ) {
        return true;
      }
    }
    const ownerId = activeTurnOwner?.ownerPlayerId ?? null;
    if (myPlayerId && ownerId === myPlayerId) return true;
    const ownerBound = ownerId ? Object.values(clientToPlayer).includes(ownerId) : false;
    if (isRoomHost && (!ownerId || !ownerBound)) return true;
    return false;
  })();

  const progressRatio =
    snapshot && snapshot.players.length > 0 ? snapshot.playedCount / snapshot.players.length : 0;
  const currentGameMode: GameMode = snapshot?.gameMode ?? "question-deck";
  const activeTourSteps =
    screen === "play"
      ? currentGameMode === "kings-game"
        ? PLAY_KINGS_TOUR_STEPS
        : currentGameMode === "carrot-in-a-box"
          ? PLAY_CARROT_TOUR_STEPS
          : currentGameMode === "sing-with-a-twist"
            ? PLAY_SING_TOUR_STEPS
            : currentGameMode === "the-impressionalist"
              ? PLAY_IMPRESSION_TOUR_STEPS
              : currentGameMode === "truth-or-dare"
                ? PLAY_TOD_TOUR_STEPS
                : PLAY_DECK_TOUR_STEPS
      : currentGameMode === "kings-game"
        ? SETUP_KINGS_TOUR_STEPS
        : currentGameMode === "carrot-in-a-box"
          ? SETUP_CARROT_TOUR_STEPS
          : currentGameMode === "sing-with-a-twist"
            ? SETUP_SING_TOUR_STEPS
            : currentGameMode === "the-impressionalist"
              ? SETUP_IMPRESSION_TOUR_STEPS
              : currentGameMode === "truth-or-dare"
                ? SETUP_TOD_TOUR_STEPS
                : SETUP_DECK_TOUR_STEPS;
  const tourFinalLabel =
    screen === "play"
      ? currentGameMode === "kings-game"
        ? "Deal the slips"
        : currentGameMode === "carrot-in-a-box"
          ? "Start bluffing"
          : currentGameMode === "sing-with-a-twist"
            ? "Grab the mic"
            : currentGameMode === "the-impressionalist"
              ? "Lights, camera, action"
              : currentGameMode === "truth-or-dare"
                ? "Ready to spin"
                : "Back to the table"
      : "Begin setting up";

  return (
    <MotionConfig reducedMotion="user">
      <div className="paper-grain" aria-hidden="true" />
      <a className="skip-link" href="#main-content">
        Skip to game
      </a>

      <AnimatePresence mode="wait">
        {screen === "intro" ? (
          <IntroStageWrapper key="intro-view">
            <IntroSplash
              isLoading={isDeckLoading}
              questions={loadedQuestions}
              penaltiesCount={penaltiesCount}
              challengesCount={challengesCount}
              savedPlayers={snapshot?.players ?? []}
              theme={theme}
              onToggleTheme={() => setTheme(prev => (prev === "dark" ? "light" : "dark"))}
              onEnterTable={handleEnterTable}
            />
          </IntroStageWrapper>
        ) : (
          <AppFrameWrapper key="table-view">
            {screen === "play" ? (
              <div className="round-strip-track" aria-hidden="true">
                <motion.div
                  className="round-strip-fill"
                  initial={false}
                  animate={{ scaleX: progressRatio }}
                  transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
                />
              </div>
            ) : null}

            <TopBar
              screen={screen === "error" ? "error" : screen}
              canStart={snapshot?.canStart ?? false}
              isSpinning={isSpinning}
              penaltiesEnabled={snapshot?.penaltiesEnabled ?? true}
              playSetting={snapshot?.playSetting ?? "in-person"}
              soundLevel={soundLevel}
              theme={theme}
              onlineRoomCode={roomCode}
              onlineCount={roomMembers.length}
              isRoomHost={isRoomHost}
              onLeaveRoom={handleLeaveRoom}
              onSwitchScreen={() => {
                if (isSpinning) return;
                if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
                setIsTourOpen(false);
                const nextScreen = screenRef.current === "play" ? "setup" : "play";
                screenRef.current = nextScreen;
                setScreen(nextScreen);
                if (roomCodeRef.current) {
                  broadcastRoomState(nextScreen);
                }
              }}
              onOpenGuide={() => setIsTourOpen(true)}
              onTogglePenalties={() => {
                if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
                const eng = engineRef.current;
                if (!eng || !snapshot) return;
                eng.setPenaltiesEnabled(!snapshot.penaltiesEnabled);
                syncState();
              }}
              onTogglePlaySetting={() => {
                if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
                const eng = engineRef.current;
                if (!eng || !snapshot) return;
                eng.setPlaySetting(snapshot.playSetting === "remote" ? "in-person" : "remote");
                soundEngine.playCardDeal();
                syncState();
              }}
              onCycleSound={() => {
                const next = cycleSoundLevel(soundLevel);
                setSoundLevel(next);
                soundEngine.setLevel(next);
                if (next !== "off") {
                  soundEngine.playVolumePreview();
                }
              }}
              onToggleTheme={() => setTheme(prev => (prev === "dark" ? "light" : "dark"))}
            />

            <main id="main-content" className="main-shell">
              <AnimatePresence mode="wait">
                {screen === "error" ? (
                  <StatusView
                    key="error-stage"
                    mode="error"
                    errorMessage={loadError}
                    onRetry={() => void loadDeck(true)}
                  />
                ) : screen === "setup" && snapshot ? (
                  <SetupStage
                    key="setup-stage"
                    gameMode={snapshot.gameMode}
                    players={snapshot.players}
                    wheelSlices={snapshot.wheelSlices}
                    askerSlices={snapshot.askerSlices}
                    levels={snapshot.levels}
                    funModes={snapshot.funModes}
                    penaltiesEnabled={snapshot.penaltiesEnabled}
                    penaltySpice={snapshot.penaltySpice}
                    playSetting={snapshot.playSetting}
                    activePenaltyPoolCount={snapshot.activePenaltyPoolCount}
                    carrotTimerSeconds={snapshot.carrotTimerSeconds}
                    selectedSingVibe={snapshot.selectedSingVibe}
                    customSongs={snapshot.customSongs}
                    activeSongPoolCount={snapshot.activeSongPoolCount}
                    selectedImpressionPack={snapshot.selectedImpressionPack}
                    activeImpressionPoolCount={snapshot.activeImpressionPoolCount}
                    canStart={snapshot.canStart}
                    minPlayersRequired={snapshot.minPlayersRequired}
                    isInRoom={isInRoom}
                    roomCode={roomCode}
                    pendingInviteCode={pendingInviteCode}
                    roomConnectionStatus={roomStatus}
                    roomConnectionError={roomError}
                    roomTransport={roomTransport}
                    isRoomHost={isRoomHost}
                    myClientId={myClientId}
                    myDisplayName={myDisplayName}
                    isSpectator={isSpectator}
                    roomMembers={roomMembers}
                    hostClientId={hostClientId}
                    onCreateRoom={handleCreateRoom}
                    onJoinRoom={handleJoinRoom}
                    onLeaveRoom={handleLeaveRoom}
                    onToggleSpectator={handleToggleSpectator}
                    onSelectGameMode={handleSelectGameMode}
                    onAddPlayer={handleAddPlayer}
                    onRemovePlayer={handleRemovePlayer}
                    onSelectLevel={handleSelectLevel}
                    onUpdateFunModes={handleUpdateFunModes}
                    onSelectPenaltySpice={handleSelectPenaltySpice}
                    onSelectPlaySetting={handleSelectPlaySetting}
                    onSetCarrotTimerSeconds={handleSetCarrotTimerSeconds}
                    onSelectSingVibe={handleSelectSingVibe}
                    onSelectImpressionPack={handleSelectImpressionPack}
                    onAddCustomSong={handleAddCustomSong}
                    onRemoveCustomSong={handleRemoveCustomSong}
                    onStartGame={() => {
                      if (!snapshot.canStart) return;
                      if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
                      setReshuffleMessage("");
                      screenRef.current = "play";
                      setScreen("play");
                      soundEngine.playCardDeal();
                      if (roomCodeRef.current) {
                        appendFeedEntry(
                          "system",
                          myDisplayNameRef.current || "Host",
                          "Started the game!"
                        );
                        broadcastRoomState("play", null);
                      }
                      const needsModeTour =
                        !roomCodeRef.current &&
                        ((snapshot.gameMode === "truth-or-dare" && !todTourCompleted) ||
                          (snapshot.gameMode === "kings-game" && !kingsTourCompleted) ||
                          (snapshot.gameMode === "carrot-in-a-box" && !carrotTourCompleted) ||
                          (snapshot.gameMode === "sing-with-a-twist" && !singTourCompleted) ||
                          (snapshot.gameMode === "the-impressionalist" && !impressionTourCompleted));
                      if (needsModeTour) {
                        if (tourTimerRef.current !== null) {
                          window.clearTimeout(tourTimerRef.current);
                        }
                        tourTimerRef.current = window.setTimeout(() => {
                          setIsTourOpen(true);
                          tourTimerRef.current = null;
                        }, 550);
                      }
                    }}
                  />
                ) : screen === "play" && snapshot ? (
                  <PlayStage
                    key="play-stage"
                    gameMode={snapshot.gameMode}
                    players={snapshot.players}
                    wheelSlices={snapshot.wheelSlices}
                    askerSlices={snapshot.askerSlices}
                    levels={snapshot.levels}
                    funModes={snapshot.funModes}
                    kingsState={snapshot.kingsState}
                    carrotState={snapshot.carrotState}
                    carrotTimerSeconds={snapshot.carrotTimerSeconds}
                    singState={snapshot.singState}
                    singSongs={[...loadedSingSongs, ...snapshot.customSongs]}
                    singTwists={loadedSingTwists}
                    selectedSingVibe={snapshot.selectedSingVibe}
                    activeSongPoolCount={snapshot.activeSongPoolCount}
                    karaokeAutoplay={karaokeAutoplay}
                    impressionState={snapshot.impressionState}
                    selectedImpressionPack={snapshot.selectedImpressionPack}
                    activeImpressionPoolCount={snapshot.activeImpressionPoolCount}
                    roundNumber={snapshot.roundNumber}
                    playedCount={snapshot.playedCount}
                    wheelRotation={snapshot.wheelRotation}
                    innerWheelRotation={snapshot.innerWheelRotation}
                    spinNonce={spinNonce}
                    isSpinning={isSpinning}
                    canStart={snapshot.canStart}
                    activePlayer={snapshot.activePlayer}
                    activeAsker={snapshot.activeAsker}
                    winnerGlowSliceId={winnerGlowSliceId}
                    winnerAskerGlowSliceId={winnerAskerGlowSliceId}
                    activePronouns={snapshot.activePronouns}
                    activeWildcard={snapshot.activeWildcard}
                    wildcardState={snapshot.wildcardState}
                    activeCurse={snapshot.activeCurse}
                    wildcardNote={snapshot.wildcardNote}
                    doubleRemaining={snapshot.doubleRemaining}
                    questionTotal={snapshot.questionTotal}
                    penaltiesRemaining={snapshot.penaltiesRemaining}
                    penaltyTotal={snapshot.penaltyTotal}
                    pendingPassFrom={snapshot.pendingPassFrom}
                    truthOrDareChoice={snapshot.truthOrDareChoice}
                    currentQuestion={snapshot.currentQuestion}
                    currentChallenge={snapshot.currentChallenge}
                    currentPenalty={snapshot.currentPenalty}
                    awaitingVote={snapshot.awaitingVote}
                    penaltiesEnabled={snapshot.penaltiesEnabled}
                    playSetting={snapshot.playSetting}
                    reshuffleMessage={reshuffleMessage}
                    liveAnnouncement={liveAnnouncement}
                    onlineRoomCode={roomCode}
                    roomMembers={roomMembers}
                    onlinePlayerIds={onlinePlayerIds}
                    myClientId={myClientId}
                    myPlayerId={myPlayerId}
                    hostPlayerId={hostPlayerId}
                    isRoomHost={isRoomHost}
                    isSpectator={isSpectator}
                    hostOverrideActive={hostOverrideActive}
                    canSpinOnline={canSpinOnline}
                    canActOnCard={canActOnCard}
                    canRevealVote={canRevealVote}
                    turnStatusLabel={activeTurnOwner?.label ?? "Live room"}
                    liveVotes={isInRoom ? liveVotes : null}
                    liveFeed={liveFeed}
                    privateKingSlip={privateKingSlip}
                    privateBlufferHasCarrot={
                      privateCarrotPeek &&
                      snapshot.carrotState &&
                      privateCarrotPeek.duelNumber === snapshot.carrotState.duelNumber
                        ? privateCarrotPeek.blufferHasCarrot
                        : null
                    }
                    onToggleHostOverride={handleToggleHostOverride}
                    onJoinAsLatePlayer={() => handleToggleSpectator(false)}
                    onSendChat={handleSendChat}
                    onSendReaction={handleSendReaction}
                    onCastOnlineVote={handleCastOnlineVote}
                    onRevealOnlineVote={handleRevealOnlineVote}
                    onSelectGameMode={handleSelectGameMode}
                    onSpinClick={handleSpinClick}
                    onSpinComplete={handleSpinComplete}
                    onInnerSpinComplete={handleInnerSpinComplete}
                    onSelectLevel={handleSelectLevel}
                    onChooseTruthOrDare={handleChooseTruthOrDare}
                    onTruthOrDareCompleted={handleTruthOrDareCompleted}
                    onPickKingSlip={handlePickKingSlip}
                    onConfirmKingPeek={handleConfirmKingPeek}
                    onEnterKingDecree={handleEnterKingDecree}
                    onToggleKingNumber={handleToggleKingNumber}
                    onDrawKingDareSpark={handleDrawKingDareSpark}
                    onClearKingDareSpark={handleClearKingDareSpark}
                    onRevealCalledNumbers={handleRevealCalledNumbers}
                    onKingDareCompleted={handleKingDareCompleted}
                    onSetCarrotTimerSeconds={handleSetCarrotTimerSeconds}
                    onOpenCarrotPeek={handleOpenCarrotPeek}
                    onCloseCarrotPeek={handleCloseCarrotPeek}
                    onDrawCarrotBluffSpark={handleDrawCarrotBluffSpark}
                    onClearCarrotBluffSpark={handleClearCarrotBluffSpark}
                    onToggleCarrotSwap={handleToggleCarrotSwap}
                    onLockCarrotBoxes={handleLockCarrotBoxes}
                    onOpenCarrotBox={handleOpenCarrotBox}
                    onOpenAllCarrotBoxes={handleOpenAllCarrotBoxes}
                    onDealCarrotForfeit={handleDealCarrotForfeit}
                    onContinueAfterCarrotReveal={handleContinueAfterCarrotReveal}
                    onPullSingLever={handlePullSingLever}
                    onSingRollComplete={handleSingRollComplete}
                    onRerollSingSong={handleRerollSingSong}
                    onToggleKaraokeAutoplay={handleToggleKaraokeAutoplay}
                    onOverrideSingYoutubeLink={handleOverrideSingYoutubeLink}
                    onSingNailedIt={handleSingNailedIt}
                    onSnapClapper={handleSnapClapper}
                    onRecastImpression={handleRecastImpression}
                    onDrawDirectorTwist={handleDrawDirectorTwist}
                    onClearDirectorTwist={handleClearDirectorTwist}
                    onImpressionOscarWorthy={handleImpressionOscarWorthy}
                    onGoToSetup={() => {
                      if (roomCodeRef.current && hostClientIdRef.current !== myClientId) return;
                      setIsTourOpen(false);
                      screenRef.current = "setup";
                      setScreen("setup");
                      if (roomCodeRef.current) {
                        broadcastRoomState("setup");
                      }
                    }}
                    onAssignPassedPlayer={handleAssignPassedPlayer}
                    onFlipWildcard={handleFlipWildcard}
                    onResolveWildcard={handleResolveWildcard}
                    onAssignWildcardVictim={handleAssignWildcardVictim}
                    onUseShield={handleUseShield}
                    onUsePowerDeflect={handleUsePowerDeflect}
                    onAnswered={handleAnswered}
                    onNextDoubleQuestion={handleNextDoubleQuestion}
                    onCantAnswer={handleCantAnswer}
                    onNewQuestion={handleNewQuestion}
                    onChallengeCompleted={handleChallengeCompleted}
                    onSwitchChallengeToQuestion={handleSwitchChallengeToQuestion}
                    onCompleteVote={handleCompleteVote}
                    onSkipVote={handleSkipVote}
                    onPenaltyDone={handlePenaltyDone}
                    onNextMultiPenalty={handleNextMultiPenalty}
                    onSwapPenalty={handleSwapPenalty}
                  />
                ) : null}
              </AnimatePresence>
            </main>

            <footer className="site-footer">
              <div className="footer-inner">
                <p className="footer-brand" translate="no">
                  Spin &amp; Know
                </p>
                <p className="footer-note">
                  {(loadedQuestions.length || 1500).toLocaleString()} clean questions across 6
                  levels, 64 UNO wild, jackpot &amp; doom cards, 104 sing-along songs, 84 vocal
                  twists, 100 movie &amp; series impressions, 32 King dares, 32 Carrot bluffs, 24
                  challenges, {penaltiesCount || 188} forfeits (112 call-ready), plus live online rooms.
                </p>
              </div>
            </footer>
          </AppFrameWrapper>
        )}
      </AnimatePresence>

      <RoundCompleteModal
        summary={roundSummary}
        gameMode={currentGameMode}
        players={snapshot?.players ?? []}
        isInRoom={isInRoom}
        isRoomHost={isRoomHost}
        onStartNextRound={handleStartNextRound}
        onEditPlayers={handleRoundEditPlayers}
        onClose={() => setRoundSummary(null)}
      />

      <GuidedTour
        isOpen={isTourOpen && (screen === "setup" || screen === "play")}
        steps={activeTourSteps}
        finalLabel={tourFinalLabel}
        onComplete={handleDismissTour}
        onSkip={handleDismissTour}
      />

      <ReactionOverlay reactions={floatingReactions} />

      <ConfettiBurst burstKey={confetti.key} intensity={confetti.intensity} />
    </MotionConfig>
  );
}

function IntroStageWrapper({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      className="intro-wrapper"
      initial={{ opacity: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
      transition={
        prefersReducedMotion
          ? REDUCED_OPACITY_TRANSITION
          : { duration: 0.7, ease: EASE_EDITORIAL }
      }
    >
      {children}
    </motion.div>
  );
}

function AppFrameWrapper({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      className="app-frame"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={
        prefersReducedMotion
          ? REDUCED_OPACITY_TRANSITION
          : { duration: 0.5, ease: EASE_EDITORIAL }
      }
    >
      {children}
    </motion.div>
  );
}

export default App;

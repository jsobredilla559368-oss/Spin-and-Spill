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
import { IntroSplash } from "./components/IntroSplash";
import { TopBar } from "./components/TopBar";
import { SetupStage } from "./components/SetupStage";
import { PlayStage } from "./components/PlayStage";
import { RoundCompleteModal } from "./components/RoundCompleteModal";
import { StatusView } from "./components/StatusView";
import { GuidedTour, type TourStep } from "./components/GuidedTour";
import { ConfettiBurst } from "./components/ConfettiBurst";

const STORAGE_KEY = "spin-and-know:v2";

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
    body: "Play Question Deck for 500 curated questions across four levels, or switch to Truth or Dare to spin for who asks and who answers."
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
    return () => {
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
  }, []);

  const syncState = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    setSnapshot(eng.getSnapshot());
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

  const handleSelectGameMode = (mode: GameMode) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setGameMode(mode);
    setReshuffleMessage("");
    setWinnerGlowSliceId(null);
    setWinnerAskerGlowSliceId(null);
    soundEngine.playCardDeal();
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
    const eng = engineRef.current;
    if (!eng) return { ok: false, error: "Game is still loading." };
    const res = eng.addPlayer(name, gender);
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
    return { ok: res.ok, error: res.error };
  };

  const handleRemovePlayer = (playerId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.removePlayer(playerId);
    syncState();
  };

  const handleSelectLevel = (level: IntensityLevel) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setLevel(level);
    syncState();
  };

  const handleUpdateFunModes = (patch: Partial<FunModesConfig>) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.setFunModes(patch);
    syncState();
  };

  const handleSpinClick = () => {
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
    setIsSpinning(true);
    setSpinNonce(n => n + 1);
    syncState();
  };

  const handleInnerSpinComplete = useCallback(() => {
    const spin = pendingSpinRef.current;
    if (!spin?.askerSlice) return;
    setWinnerAskerGlowSliceId(spin.askerSlice.id);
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
    const spin = pendingSpinRef.current;
    pendingSpinRef.current = null;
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

      if (spin.pickedSecretNumber) {
        setLiveAnnouncement(
          `Secret Numbers Wheel landed on Number ${spin.pickedSecretNumber}.`
        );
      } else if (spin.asker && spin.winner) {
        if (engineRef.current?.getSnapshot().gameMode === "carrot-in-a-box") {
          setLiveAnnouncement(
            `${spin.asker.name} is the Bluffer and ${spin.winner.name} is the Swapper. Pass the screen to ${spin.asker.name} to peek privately.`
          );
        } else {
          setLiveAnnouncement(
            `${spin.asker.name} asks ${spin.winner.name}. ${spin.winner.name}, choose Truth or Dare.`
          );
        }
      } else if (spin.wildcardCard && spin.winner) {
        setLiveAnnouncement(
          spin.wildcardSlot === "doom"
            ? `${spin.winner.name} landed on the Obsidian Card of Doom! Tap the face-down card to flip and reveal.`
            : spin.wildcardSlot === "jackpot"
              ? `${spin.winner.name} hit the Royal Sapphire Jackpot Vault! Tap the face-down platinum card to reveal.`
              : `${spin.winner.name} landed on a Casino Wild Card! Tap the face-down foil card to flip and reveal.`
        );
        soundEngine.playCasinoDeal();
      } else if (spin.wildcardKind === "pass-to-friend" && spin.pendingPassFrom) {
        setLiveAnnouncement(
          `Wildcard: Pass to a Friend. ${spin.pendingPassFrom.name} chooses who answers next.`
        );
      } else if (spin.wildcardKind === "group-question" && spin.question) {
        setLiveAnnouncement(
          `Wildcard: Group Question. Everyone answers: ${spin.question.text}`
        );
      } else if (spin.challenge && spin.winner) {
        setLiveAnnouncement(
          `Wheel landed on ${spin.winner.name}. Bonus challenge, ${spin.challenge.category}: ${spin.challenge.text}`
        );
      } else if (spin.winner && spin.question) {
        setLiveAnnouncement(
          `Wheel landed on ${spin.winner.name}. ${spin.question.level}, ${spin.question.category}: ${spin.question.text}`
        );
      } else if (spin.winner && engineRef.current?.getSnapshot().gameMode === "sing-with-a-twist") {
        setLiveAnnouncement(
          `${spin.winner.name} takes the mic! Pull the arcade slot lever to roll a song and a twist.`
        );
      } else if (
        spin.winner &&
        engineRef.current?.getSnapshot().gameMode === "the-impressionalist"
      ) {
        setLiveAnnouncement(
          `${spin.winner.name} steps onto the set! Snap the Movie Clapperboard to reveal your actor and iconic line.`
        );
      }
      if (!spin.wildcardCard) {
        soundEngine.playWinChime();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
      }
    }
    syncState();
  }, [syncState]);

  const finishTurn = (outcome: TurnOutcome) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.completeTurn(outcome);
    soundEngine.playCardDeal();
    syncState();
    if (res.roundComplete) {
      soundEngine.playRoundComplete();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
      setRoundSummary(res);
    }
  };

  const handleChooseTruthOrDare = (choice: TruthOrDareChoice) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.chooseTruthOrDare(choice)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleTruthOrDareCompleted = (choice: TruthOrDareChoice) => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    const outcome: TurnOutcome = choice === "dare" ? "dare-completed" : "truth-completed";
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = outcome;
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn(outcome);
  };

  const handlePickKingSlip = (slipId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.pickKingSlip(slipId);
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleConfirmKingPeek = () => {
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
    } else {
      soundEngine.playCardDeal();
    }
    syncState();
  };

  const handleEnterKingDecree = () => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.enterKingDecree()) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleToggleKingNumber = (secretNumber: number) => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    if (eng.toggleCalledNumber(secretNumber)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleDrawKingDareSpark = () => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.drawKingDareSpark();
    soundEngine.playCardDeal();
    syncState();
  };

  const handleClearKingDareSpark = () => {
    const eng = engineRef.current;
    if (!eng || isSpinning) return;
    eng.clearKingDareSpark();
    syncState();
  };

  const handleRevealCalledNumbers = () => {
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
    syncState();
  };

  const handleKingDareCompleted = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "king-completed";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("king-completed");
  };

  const handleSetCarrotTimerSeconds = (seconds: CarrotTimerSeconds) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setCarrotTimerSeconds(seconds);
    soundEngine.playCardDeal();
    syncState();
  };

  const handleSelectPenaltySpice = (spice: PenaltySpice) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPenaltySpice(spice);
    soundEngine.playCardDeal();
    syncState();
  };

  const handleSelectPlaySetting = (setting: PlaySetting) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPlaySetting(setting);
    soundEngine.playCardDeal();
    syncState();
  };

  const handleOpenCarrotPeek = () => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.openCarrotPeek()) {
      soundEngine.playLidPop();
      syncState();
    }
  };

  const handleCloseCarrotPeek = () => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.closeCarrotPeek()) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleDrawCarrotBluffSpark = (role: "bluffer" | "swapper") => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.drawCarrotBluffSpark(role)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleClearCarrotBluffSpark = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.clearCarrotBluffSpark();
    syncState();
  };

  const handleToggleCarrotSwap = () => {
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
    syncState();
  };

  const handleLockCarrotBoxes = useCallback(
    (reason: "timeout" | "early") => {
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
      syncState();
    },
    [syncState]
  );

  const handleOpenCarrotBox = (owner: CarrotBoxOwner) => {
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
      }
    } else {
      setLiveAnnouncement(
        res.boxHadCarrot
          ? "Lid popped off: Carrot found! Pull off the remaining lid to finish the duel."
          : "Lid popped off: Empty box! Pull off the remaining lid to reveal the carrot."
      );
    }
    syncState();
  };

  const handleOpenAllCarrotBoxes = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.openAllCarrotBoxes();
    if (!res.ok) return;
    soundEngine.playLidPop();
    soundEngine.playWinChime();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    if (res.winner) {
      setLiveAnnouncement(`Both boxes opened! ${res.winner.name} wins the Carrot!`);
    }
    syncState();
  };

  const handleDealCarrotForfeit = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot || !snapshot.penaltiesEnabled) return;
    eng.drawPenalty();
    soundEngine.playCardDeal();
    syncState();
  };

  const handleContinueAfterCarrotReveal = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "carrot-completed";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("carrot-completed");
  };

  const handleSelectSingVibe = (vibe: SingVibe) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.setSingVibe(vibe)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleAddCustomSong = (title: string, artist: string, youtubeInput = "") => {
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

  const handleOverrideSingYoutubeLink = (rawInput: string) => {
    const eng = engineRef.current;
    if (!eng) return { ok: false, error: "Game is still loading." };
    const res = eng.setCurrentSingYoutubeId(rawInput);
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
    return { ok: res.ok, error: res.error };
  };

  const handleRemoveCustomSong = (songId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.removeCustomSong(songId)) {
      syncState();
    }
  };

  const handlePullSingLever = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.pullSingSlotLever();
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleRerollSingSong = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.rerollSingSong();
    if (res.ok) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleSingRollComplete = useCallback(() => {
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
    }
    syncState();
  }, [syncState]);

  const handleSingNailedIt = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "sing-completed";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("sing-completed");
  };

  const handleSelectImpressionPack = (pack: ImpressionPack) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.setImpressionPack(pack)) {
      soundEngine.playCardDeal();
      syncState();
    }
  };

  const handleSnapClapper = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.snapClapperboard();
    if (!res.ok || !res.card) return;
    soundEngine.playClapperSnap();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "win" }));
    setLiveAnnouncement(
      `Action! Impersonate ${res.card.actor} as ${res.card.character} in ${res.card.work}. Line: ${res.card.line}`
    );
    syncState();
  };

  const handleRecastImpression = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.recastImpression();
    if (!res.ok || !res.card) return;
    soundEngine.playClapperSnap();
    setLiveAnnouncement(
      `Re-cast! Impersonate ${res.card.actor} as ${res.card.character} in ${res.card.work}. Line: ${res.card.line}`
    );
    syncState();
  };

  const handleDrawDirectorTwist = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const twist = eng.drawDirectorTwist();
    if (!twist) return;
    soundEngine.playCardDeal();
    setLiveAnnouncement(`Director's Twist: ${twist.title}. ${twist.text}`);
    syncState();
  };

  const handleClearDirectorTwist = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.clearDirectorTwist();
    syncState();
  };

  const handleImpressionOscarWorthy = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "impression-completed";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("impression-completed");
  };

  const handleAnswered = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "answered";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("answered");
  };

  const handleChallengeCompleted = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (snapshot.funModes.groupVote) {
      pendingOutcomeRef.current = "challenge-completed";
      eng.beginGroupVote();
      soundEngine.playCardDeal();
      syncState();
      return;
    }
    finishTurn("challenge-completed");
  };

  const handleCompleteVote = (votes: VoteCounts) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.recordTurnVote(votes);
    finishTurn(pendingOutcomeRef.current);
  };

  const handleSkipVote = () => {
    finishTurn(pendingOutcomeRef.current);
  };

  const handleNextDoubleQuestion = () => {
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

  const handleAssignPassedPlayer = (playerId: string) => {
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
    }
    soundEngine.playCardDeal();
    syncState();
  };

  const handleFlipWildcard = () => {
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
    setLiveAnnouncement(
      `Flipped ${res.card.title}! ${res.card.ruleText}`
    );
    syncState();
  };

  const handleResolveWildcard = (choice: "penalty" | "questions" = "penalty") => {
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
      syncState();
      if (res.turnResult.roundComplete) {
        soundEngine.playRoundComplete();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
        setRoundSummary(res.turnResult);
      }
      return;
    }
    soundEngine.playCardDeal();
    syncState();
  };

  const handleAssignWildcardVictim = (targetPlayerId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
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
      syncState();
      if (res.turnResult.roundComplete) {
        soundEngine.playRoundComplete();
        setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
        setRoundSummary(res.turnResult);
      }
      return;
    }
    if (res.action === "penalty") {
      soundEngine.playDoomSting();
    } else {
      soundEngine.playCardDeal();
    }
    syncState();
  };

  const handleUseShield = () => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.useShieldOnWildcard();
    if (!res.ok || !res.turnResult) return;
    soundEngine.playShieldDeflect();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "casino-gold" }));
    setLiveAnnouncement(
      `${res.blockedPlayer?.name ?? "Player"} used a Golden Shield to block the card safely!`
    );
    syncState();
    if (res.turnResult.roundComplete) {
      soundEngine.playRoundComplete();
      setConfetti(prev => ({ key: prev.key + 1, intensity: "round" }));
      setRoundSummary(res.turnResult);
    }
  };

  const handleUsePowerDeflect = (targetPlayerId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const res = eng.usePowerDeflect(targetPlayerId);
    if (!res.ok) return;
    soundEngine.playShieldDeflect();
    setConfetti(prev => ({ key: prev.key + 1, intensity: "jackpot" }));
    setLiveAnnouncement(
      `${res.fromPlayer?.name ?? "Player"} used a Power Deflect card to bounce this turn onto ${res.targetPlayer?.name ?? "a rival"}!`
    );
    syncState();
  };

  const handleNextMultiPenalty = () => {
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

  const handleCantAnswer = () => {
    const eng = engineRef.current;
    if (!eng || !snapshot) return;
    if (!snapshot.penaltiesEnabled) {
      finishTurn("skipped");
      return;
    }
    eng.drawPenalty();
    soundEngine.playCardDeal();
    syncState();
  };

  const handleNewQuestion = () => {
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
    syncState();
  };

  const handleSwitchChallengeToQuestion = () => {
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

  const handleSwapPenalty = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.swapToSpokenPenalty();
    soundEngine.playCardDeal();
    syncState();
  };

  const handleStartNextRound = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.startNextRound();
    setRoundSummary(null);
    soundEngine.playCardDeal();
    syncState();
  };

  const handleRoundEditPlayers = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.startNextRound();
    setRoundSummary(null);
    setScreen("setup");
    syncState();
  };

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
              onSwitchScreen={() => {
                if (isSpinning) return;
                setIsTourOpen(false);
                setScreen(prev => (prev === "play" ? "setup" : "play"));
              }}
              onOpenGuide={() => setIsTourOpen(true)}
              onTogglePenalties={() => {
                const eng = engineRef.current;
                if (!eng || !snapshot) return;
                eng.setPenaltiesEnabled(!snapshot.penaltiesEnabled);
                syncState();
              }}
              onTogglePlaySetting={() => {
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
                      setReshuffleMessage("");
                      setScreen("play");
                      soundEngine.playCardDeal();
                      const needsModeTour =
                        (snapshot.gameMode === "truth-or-dare" && !todTourCompleted) ||
                        (snapshot.gameMode === "kings-game" && !kingsTourCompleted) ||
                        (snapshot.gameMode === "carrot-in-a-box" && !carrotTourCompleted) ||
                        (snapshot.gameMode === "sing-with-a-twist" && !singTourCompleted) ||
                        (snapshot.gameMode === "the-impressionalist" && !impressionTourCompleted);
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
                      setIsTourOpen(false);
                      setScreen("setup");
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
                    onPenaltyDone={() => finishTurn("penalty")}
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
                  challenges, {penaltiesCount || 188} forfeits (112 call-ready).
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

import type {
  CarrotBoxOwner,
  CarrotTimerSeconds,
  EngineFullState,
  GameSnapshot,
  GenderOption,
  TruthOrDareChoice,
  TurnCompletionResult,
  VoteCounts
} from "../engine/gameEngine";

export type RoomConnectionStatus = "disconnected" | "connecting" | "connected" | "error";
export type RoomTransportKind = "supabase" | "local-broadcast";

export interface RoomPresenceMember {
  clientId: string;
  name: string;
  gender: GenderOption;
  joinedAt: number;
  isSpectator: boolean;
}

export interface LiveFeedEntry {
  id: string;
  kind: "action" | "chat" | "system";
  senderName: string;
  senderClientId?: string;
  text: string;
  timestamp: number;
}

export type ReactionCode = "clap" | "lol" | "shock" | "fire" | "sus";

export interface FloatingReaction {
  id: string;
  code: ReactionCode;
  label: string;
  senderName: string;
  senderClientId?: string;
  createdAt: number;
}

export type PrivateSecretPacket =
  | {
      targetClientId: string;
      kind: "king-slip";
      decreeNumber: number;
      slipId: string;
      role: "king" | "number";
      secretNumber: number | null;
    }
  | {
      targetClientId: string;
      kind: "carrot-peek";
      duelNumber: number;
      blufferHasCarrot: boolean;
    };

export interface LiveVoteState {
  active: boolean;
  revealed: boolean;
  votesByClient: Record<string, keyof VoteCounts>;
}

export interface RoomSpinEvent {
  nonce: number;
  wheelRotation: number;
  innerWheelRotation: number;
  isSpinning: boolean;
  winnerSliceId: string | null;
  askerSliceId: string | null;
  startedAt: number;
}

export type ClientAction =
  | { type: "spin" }
  | { type: "flip-wildcard" }
  | { type: "resolve-wildcard"; choice?: "penalty" | "questions" }
  | { type: "assign-wildcard-victim"; targetPlayerId: string }
  | { type: "use-shield" }
  | { type: "use-power-deflect"; targetPlayerId: string }
  | { type: "assign-passed-player"; targetPlayerId: string }
  | { type: "answered" }
  | { type: "next-double" }
  | { type: "cant-answer" }
  | { type: "new-question" }
  | { type: "challenge-done" }
  | { type: "switch-challenge" }
  | { type: "penalty-done" }
  | { type: "next-penalty" }
  | { type: "swap-penalty" }
  | { type: "tod-choose"; choice: TruthOrDareChoice }
  | { type: "tod-complete"; choice: TruthOrDareChoice }
  | { type: "king-pick-slip"; slipId: string }
  | { type: "king-confirm-peek" }
  | { type: "king-enter-decree" }
  | { type: "king-toggle-num"; secretNumber: number }
  | { type: "king-dare-spark" }
  | { type: "king-clear-spark" }
  | { type: "king-reveal" }
  | { type: "king-complete" }
  | { type: "carrot-timer"; seconds: CarrotTimerSeconds }
  | { type: "carrot-peek-open" }
  | { type: "carrot-peek-close" }
  | { type: "carrot-bluff-spark"; role: "bluffer" | "swapper" }
  | { type: "carrot-clear-spark" }
  | { type: "carrot-swap" }
  | { type: "carrot-lock"; reason: "timeout" | "early" }
  | { type: "carrot-open-box"; owner: CarrotBoxOwner }
  | { type: "carrot-open-all" }
  | { type: "carrot-forfeit" }
  | { type: "carrot-continue" }
  | { type: "sing-pull" }
  | { type: "sing-roll-done" }
  | { type: "sing-reroll" }
  | { type: "sing-override-yt"; rawInput: string }
  | { type: "sing-nailed" }
  | { type: "imp-snap" }
  | { type: "imp-recast" }
  | { type: "imp-twist" }
  | { type: "imp-clear-twist" }
  | { type: "imp-oscar" }
  | { type: "cast-vote"; choice: keyof VoteCounts }
  | { type: "reveal-vote" }
  | { type: "finish-vote" }
  | { type: "skip-vote" }
  | { type: "next-round" }
  | { type: "join-as-player"; name: string; gender: GenderOption }
  | { type: "become-spectator" }
  | { type: "leave-room" };

export interface ClientActionEnvelope {
  clientId: string;
  senderName: string;
  action: ClientAction;
}

export interface RoomSyncPacket {
  version: number;
  roomCode: string;
  hostClientId: string;
  screen: "setup" | "play";
  fullState: EngineFullState;
  snapshot: GameSnapshot;
  spinEvent: RoomSpinEvent;
  liveVotes: LiveVoteState;
  roundSummary: TurnCompletionResult | null;
  clientToPlayer: Record<string, string>;
  hostOverrideActive: boolean;
  reshuffleMessage: string;
  liveAnnouncement: string;
  activityFeed: LiveFeedEntry[];
}

export const REACTION_OPTIONS: ReadonlyArray<{ code: ReactionCode; label: string }> = [
  { code: "clap", label: "CLAP" },
  { code: "lol", label: "LOL" },
  { code: "shock", label: "SHOCK" },
  { code: "fire", label: "FIRE" },
  { code: "sus", label: "SUS" }
];

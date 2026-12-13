import type { GameSnapshot, VoteCounts } from "../engine/gameEngine";
import type { ClientAction, LiveVoteState, RoomPresenceMember } from "./roomTypes";

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(randomInt?: (max: number) => number): string {
  const pick =
    randomInt ??
    ((max: number) => {
      if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
        const buf = new Uint32Array(1);
        globalThis.crypto.getRandomValues(buf);
        return buf[0] % max;
      }
      return Math.floor(Math.random() * max);
    });
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += ROOM_ALPHABET[pick(ROOM_ALPHABET.length)];
  }
  return out;
}

export function normalizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

export function parseRoomCodeFromSearch(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    const code = normalizeRoomCode(params.get("room") ?? "");
    return code.length >= 4 ? code : null;
  } catch {
    return null;
  }
}

export function buildRoomInviteUrl(roomCode: string, origin: string, pathname = "/"): string {
  const cleanCode = normalizeRoomCode(roomCode);
  const base = `${origin.replace(/\/$/, "")}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
  const url = new URL(base);
  url.searchParams.set("room", cleanCode);
  return url.toString();
}

/**
 * Deterministically elect the room Host from currently online Presence members.
 * Keeps the existing Host if still connected; otherwise promotes the earliest-joined
 * online non-spectator (falling back to earliest online member).
 */
export function electHostClientId(
  members: readonly RoomPresenceMember[],
  currentHostId: string | null
): string | null {
  if (members.length === 0) return null;
  if (currentHostId && members.some(m => m.clientId === currentHostId)) {
    return currentHostId;
  }
  const sorted = [...members].sort((a, b) => {
    if (a.isSpectator !== b.isSpectator) return a.isSpectator ? 1 : -1;
    if (a.joinedAt !== b.joinedAt) return a.joinedAt - b.joinedAt;
    return a.clientId.localeCompare(b.clientId);
  });
  return sorted[0]?.clientId ?? null;
}

export function aggregateLiveVotes(liveVotes: LiveVoteState): VoteCounts {
  const counts: VoteCounts = { loved: 0, interesting: 0, wantMore: 0 };
  for (const choice of Object.values(liveVotes.votesByClient)) {
    if (choice === "loved" || choice === "interesting" || choice === "wantMore") {
      counts[choice]++;
    }
  }
  return counts;
}

export interface TurnOwnerInfo {
  ownerPlayerId: string | null;
  ownerName: string | null;
  anyoneCanSpin: boolean;
  label: string;
}

/**
 * Identify which player currently owns the active interaction across all 6 modes.
 */
export function getActiveTurnOwner(snapshot: GameSnapshot): TurnOwnerInfo {
  const findName = (id: string | null | undefined) =>
    id ? snapshot.players.find(p => p.id === id)?.name ?? null : null;

  if (snapshot.awaitingVote) {
    return {
      ownerPlayerId: snapshot.activePlayer?.id ?? null,
      ownerName: snapshot.activePlayer?.name ?? null,
      anyoneCanSpin: false,
      label: "Everyone cast your live Group Vote!"
    };
  }

  if (snapshot.gameMode === "kings-game" && snapshot.kingsState) {
    const ks = snapshot.kingsState;
    if (ks.phase === "draw") {
      const name = findName(ks.currentDrawerId);
      return {
        ownerPlayerId: ks.currentDrawerId,
        ownerName: name,
        anyoneCanSpin: false,
        label: name ? `${name} is drawing a secret slip` : "Drawing royal slips"
      };
    }
    if (ks.phase === "king-reveal" || ks.phase === "decree") {
      const name = findName(ks.kingPlayerId);
      return {
        ownerPlayerId: ks.kingPlayerId,
        ownerName: name,
        anyoneCanSpin: false,
        label: name ? `King ${name} is issuing the decree` : "King's Decree"
      };
    }
    const name = findName(ks.kingPlayerId);
    return {
      ownerPlayerId: ks.kingPlayerId,
      ownerName: name,
      anyoneCanSpin: false,
      label: name ? `King ${name} oversees the called subjects` : "Subjects acting live"
    };
  }

  if (snapshot.gameMode === "carrot-in-a-box" && snapshot.carrotState) {
    const cs = snapshot.carrotState;
    if (cs.phase === "idle") {
      return {
        ownerPlayerId: null,
        ownerName: null,
        anyoneCanSpin: true,
        label: "Ready to spin the Carrot twin wheel"
      };
    }
    if (cs.phase === "peek-guard" || cs.phase === "peek-open") {
      const name = findName(cs.blufferId);
      return {
        ownerPlayerId: cs.blufferId,
        ownerName: name,
        anyoneCanSpin: false,
        label: name ? `${name} is privately peeking inside Box A` : "Bluffer peeking privately"
      };
    }
    if (cs.phase === "bluff" || cs.phase === "unbox") {
      const name = findName(cs.swapperId);
      return {
        ownerPlayerId: cs.swapperId,
        ownerName: name,
        anyoneCanSpin: false,
        label:
          cs.phase === "bluff"
            ? `${name ?? "Swapper"} decides Keep or Swap`
            : `${name ?? "Swapper"} opens the locked boxes`
      };
    }
    const name = findName(cs.loserId ?? cs.winnerId);
    return {
      ownerPlayerId: cs.loserId ?? cs.winnerId,
      ownerName: name,
      anyoneCanSpin: false,
      label: `${findName(cs.winnerId) ?? "Winner"} found the carrot!`
    };
  }

  if (snapshot.gameMode === "sing-with-a-twist" && snapshot.singState) {
    const ss = snapshot.singState;
    if (ss.phase === "idle") {
      return {
        ownerPlayerId: null,
        ownerName: null,
        anyoneCanSpin: true,
        label: "Ready to spin for the next singer"
      };
    }
    const name = findName(ss.singerId);
    return {
      ownerPlayerId: ss.singerId,
      ownerName: name,
      anyoneCanSpin: false,
      label: name ? `${name} has the mic!` : "Singer on stage"
    };
  }

  if (snapshot.gameMode === "the-impressionalist" && snapshot.impressionState) {
    const is = snapshot.impressionState;
    if (is.phase === "idle") {
      return {
        ownerPlayerId: null,
        ownerName: null,
        anyoneCanSpin: true,
        label: "Ready to cast the next star"
      };
    }
    const name = findName(is.performerId);
    return {
      ownerPlayerId: is.performerId,
      ownerName: name,
      anyoneCanSpin: false,
      label: name ? `${name} is on set!` : "Performer on set"
    };
  }

  if (snapshot.wildcardState && snapshot.wildcardState.phase !== "resolved") {
    const holderName = findName(snapshot.wildcardState.holderId);
    return {
      ownerPlayerId: snapshot.wildcardState.holderId,
      ownerName: holderName,
      anyoneCanSpin: false,
      label: holderName ? `${holderName} controls the Casino card` : "Casino card spotlight"
    };
  }

  if (snapshot.pendingPassFrom) {
    return {
      ownerPlayerId: snapshot.pendingPassFrom.id,
      ownerName: snapshot.pendingPassFrom.name,
      anyoneCanSpin: false,
      label: `${snapshot.pendingPassFrom.name} chooses who answers next`
    };
  }

  if (snapshot.activePlayer) {
    return {
      ownerPlayerId: snapshot.activePlayer.id,
      ownerName: snapshot.activePlayer.name,
      anyoneCanSpin: false,
      label: `${snapshot.activePlayer.name}'s turn`
    };
  }

  return {
    ownerPlayerId: null,
    ownerName: null,
    anyoneCanSpin: true,
    label: "Ready to spin the wheel"
  };
}

/**
 * Turn-aware permission guard for online multiplayer rooms.
 * - Everyone can vote, join roster, or become spectator.
 * - Host can always act (especially when Host override is on, or to advance stuck turns).
 * - Active player for the current phase can operate their own turn controls directly.
 */
export function canClientPerformAction(
  clientId: string,
  action: ClientAction,
  snapshot: GameSnapshot,
  clientToPlayer: Readonly<Record<string, string>>,
  hostClientId: string | null,
  hostOverrideActive: boolean
): boolean {
  // Always allowed for any connected participant
  if (
    action.type === "cast-vote" ||
    action.type === "join-as-player" ||
    action.type === "become-spectator" ||
    action.type === "leave-room"
  ) {
    return true;
  }

  const isHost = Boolean(hostClientId && clientId === hostClientId);
  const myPlayerId = clientToPlayer[clientId] ?? null;

  // Host-only lifecycle actions (or Host override on any action)
  if (action.type === "next-round") {
    return isHost;
  }

  if (isHost && hostOverrideActive) {
    return true;
  }

  // Group vote reveal / finish / skip: Host or active player
  if (action.type === "reveal-vote" || action.type === "finish-vote" || action.type === "skip-vote") {
    return isHost || Boolean(myPlayerId && snapshot.activePlayer?.id === myPlayerId);
  }

  const owner = getActiveTurnOwner(snapshot);

  // Spin button: when idle (anyoneCanSpin), any seated player or Host may spin!
  // In King's Game decree, only the King (or Host) spins the secret numbers wheel.
  if (action.type === "spin") {
    if (snapshot.gameMode === "kings-game") {
      return isHost || Boolean(myPlayerId && snapshot.kingsState?.kingPlayerId === myPlayerId);
    }
    if (owner.anyoneCanSpin) {
      return isHost || Boolean(myPlayerId);
    }
    return isHost || Boolean(myPlayerId && owner.ownerPlayerId === myPlayerId);
  }

  // Carrot bluff spark: both Bluffer and Swapper can draw their own spark!
  if (action.type === "carrot-bluff-spark" && snapshot.carrotState) {
    if (action.role === "bluffer") {
      return isHost || myPlayerId === snapshot.carrotState.blufferId;
    }
    return isHost || myPlayerId === snapshot.carrotState.swapperId;
  }

  // Carrot unbox: either Bluffer or Swapper can pop open boxes
  if (
    (action.type === "carrot-open-box" || action.type === "carrot-open-all") &&
    snapshot.carrotState
  ) {
    return (
      isHost ||
      myPlayerId === snapshot.carrotState.swapperId ||
      myPlayerId === snapshot.carrotState.blufferId
    );
  }

  // All other active turn actions belong to the current turn owner (plus Host fallback if owner is an offline/local seat)
  if (myPlayerId && owner.ownerPlayerId === myPlayerId) {
    return true;
  }

  // If the turn owner seat is not bound to any online client (e.g., local extra seat added by Host), Host controls it
  const ownerHasBoundClient = owner.ownerPlayerId
    ? Object.values(clientToPlayer).includes(owner.ownerPlayerId)
    : false;
  if (isHost && (!owner.ownerPlayerId || !ownerHasBoundClient)) {
    return true;
  }

  return false;
}

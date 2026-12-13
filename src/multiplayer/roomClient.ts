import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeRoomCode } from "./permissions";
import type {
  ClientActionEnvelope,
  FloatingReaction,
  LiveFeedEntry,
  PrivateSecretPacket,
  RoomConnectionStatus,
  RoomPresenceMember,
  RoomSyncPacket,
  RoomTransportKind
} from "./roomTypes";

export interface RoomClientCallbacks {
  onStatusChange: (status: RoomConnectionStatus, error?: string) => void;
  onPresenceChange: (members: RoomPresenceMember[]) => void;
  onSyncPacket: (packet: RoomSyncPacket) => void;
  onPrivateSecret: (packet: PrivateSecretPacket) => void;
  onClientAction: (envelope: ClientActionEnvelope) => void;
  onChatMessage: (entry: LiveFeedEntry) => void;
  onReaction: (reaction: FloatingReaction) => void;
  onRequestSync: (requesterClientId: string) => void;
}

export interface RoomClientHandle {
  readonly roomCode: string;
  readonly transport: RoomTransportKind;
  updatePresence: (member: RoomPresenceMember) => Promise<void>;
  broadcastSync: (packet: RoomSyncPacket) => Promise<void>;
  sendPrivateSecret: (packet: PrivateSecretPacket) => Promise<void>;
  sendClientAction: (envelope: ClientActionEnvelope) => Promise<void>;
  sendChat: (entry: LiveFeedEntry) => Promise<void>;
  sendReaction: (reaction: FloatingReaction) => Promise<void>;
  requestSync: (requesterClientId: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

let cachedSupabase: SupabaseClient | null = null;

export function hasSupabaseConfig(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(typeof url === "string" && url.trim() && typeof key === "string" && key.trim());
}

function getSupabaseClient(): SupabaseClient | null {
  if (!hasSupabaseConfig()) return null;
  if (!cachedSupabase) {
    cachedSupabase = createClient(
      String(import.meta.env.VITE_SUPABASE_URL).trim(),
      String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).trim(),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        },
        realtime: {
          params: {
            eventsPerSecond: 20
          }
        }
      }
    );
  }
  return cachedSupabase;
}

function shouldForceLocalTransport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("transport") === "local") return true;
  } catch {
    // Ignore URL errors
  }
  return !hasSupabaseConfig();
}

/**
 * Local same-browser multi-tab transport using BroadcastChannel so offline dev and
 * 2-window automated QA exercise the exact same Host/Guest protocol as Supabase Realtime.
 */
function connectLocalBroadcastRoom(
  roomCode: string,
  initialMember: RoomPresenceMember,
  callbacks: RoomClientCallbacks
): RoomClientHandle {
  const channelName = `spin-and-know-room:${roomCode}`;
  const bc = new BroadcastChannel(channelName);
  const membersMap = new Map<string, RoomPresenceMember>();
  let myMember = { ...initialMember };
  membersMap.set(myMember.clientId, myMember);

  const emitPresence = () => {
    callbacks.onPresenceChange([...membersMap.values()]);
  };

  bc.onmessage = event => {
    const msg = event.data as
      | { event: "presence-announce"; payload: RoomPresenceMember }
      | { event: "presence-leave"; payload: { clientId: string } }
      | { event: "presence-ping"; payload: { requesterClientId: string } }
      | { event: "room-state"; payload: RoomSyncPacket }
      | { event: "private-secret"; payload: PrivateSecretPacket }
      | { event: "client-action"; payload: ClientActionEnvelope }
      | { event: "chat"; payload: LiveFeedEntry }
      | { event: "reaction"; payload: FloatingReaction }
      | { event: "request-sync"; payload: { requesterClientId: string } };
    if (!msg || typeof msg !== "object") return;

    if (msg.event === "presence-announce") {
      membersMap.set(msg.payload.clientId, msg.payload);
      emitPresence();
    } else if (msg.event === "presence-leave") {
      membersMap.delete(msg.payload.clientId);
      emitPresence();
    } else if (msg.event === "presence-ping") {
      bc.postMessage({ event: "presence-announce", payload: myMember });
    } else if (msg.event === "room-state") {
      callbacks.onSyncPacket(msg.payload);
    } else if (msg.event === "private-secret") {
      callbacks.onPrivateSecret(msg.payload);
    } else if (msg.event === "client-action") {
      callbacks.onClientAction(msg.payload);
    } else if (msg.event === "chat") {
      callbacks.onChatMessage(msg.payload);
    } else if (msg.event === "reaction") {
      callbacks.onReaction(msg.payload);
    } else if (msg.event === "request-sync") {
      callbacks.onRequestSync(msg.payload.requesterClientId);
    }
  };

  // Announce presence & discover existing tabs right away
  callbacks.onStatusChange("connected");
  emitPresence();
  bc.postMessage({ event: "presence-announce", payload: myMember });
  bc.postMessage({ event: "presence-ping", payload: { requesterClientId: myMember.clientId } });

  return {
    roomCode,
    transport: "local-broadcast",
    async updatePresence(member) {
      myMember = { ...member };
      membersMap.set(myMember.clientId, myMember);
      emitPresence();
      bc.postMessage({ event: "presence-announce", payload: myMember });
    },
    async broadcastSync(packet) {
      bc.postMessage({ event: "room-state", payload: packet });
    },
    async sendPrivateSecret(packet) {
      bc.postMessage({ event: "private-secret", payload: packet });
    },
    async sendClientAction(envelope) {
      bc.postMessage({ event: "client-action", payload: envelope });
    },
    async sendChat(entry) {
      bc.postMessage({ event: "chat", payload: entry });
    },
    async sendReaction(reaction) {
      bc.postMessage({ event: "reaction", payload: reaction });
    },
    async requestSync(requesterClientId) {
      bc.postMessage({ event: "request-sync", payload: { requesterClientId } });
    },
    async disconnect() {
      try {
        bc.postMessage({ event: "presence-leave", payload: { clientId: myMember.clientId } });
      } catch {
        // Ignore closed channel error
      }
      bc.close();
      callbacks.onStatusChange("disconnected");
    }
  };
}

/**
 * Connect to a real-time Spin & Know multiplayer room via Supabase Realtime Broadcast + Presence
 * (with automatic BroadcastChannel fallback when running offline or with ?transport=local).
 */
export function connectRoomClient(
  rawRoomCode: string,
  initialMember: RoomPresenceMember,
  callbacks: RoomClientCallbacks
): RoomClientHandle {
  const roomCode = normalizeRoomCode(rawRoomCode);

  if (shouldForceLocalTransport()) {
    return connectLocalBroadcastRoom(roomCode, initialMember, callbacks);
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return connectLocalBroadcastRoom(roomCode, initialMember, callbacks);
  }

  callbacks.onStatusChange("connecting");

  const channel: RealtimeChannel = supabase.channel(`spin-room:${roomCode}`, {
    config: {
      broadcast: { self: false },
      presence: { key: initialMember.clientId }
    }
  });

  const extractPresenceMembers = (): RoomPresenceMember[] => {
    const state = channel.presenceState<RoomPresenceMember>();
    const map = new Map<string, RoomPresenceMember>();
    for (const entries of Object.values(state)) {
      if (!Array.isArray(entries)) continue;
      for (const item of entries) {
        if (item && typeof item.clientId === "string") {
          map.set(item.clientId, {
            clientId: item.clientId,
            name: item.name,
            gender: item.gender,
            joinedAt: typeof item.joinedAt === "number" ? item.joinedAt : Date.now(),
            isSpectator: Boolean(item.isSpectator)
          });
        }
      }
    }
    return [...map.values()];
  };

  channel
    .on("presence", { event: "sync" }, () => {
      callbacks.onPresenceChange(extractPresenceMembers());
    })
    .on("broadcast", { event: "room-state" }, ({ payload }) => {
      if (payload && typeof payload === "object") callbacks.onSyncPacket(payload as RoomSyncPacket);
    })
    .on("broadcast", { event: "private-secret" }, ({ payload }) => {
      if (payload && typeof payload === "object") {
        callbacks.onPrivateSecret(payload as PrivateSecretPacket);
      }
    })
    .on("broadcast", { event: "client-action" }, ({ payload }) => {
      if (payload && typeof payload === "object") {
        callbacks.onClientAction(payload as ClientActionEnvelope);
      }
    })
    .on("broadcast", { event: "chat" }, ({ payload }) => {
      if (payload && typeof payload === "object") callbacks.onChatMessage(payload as LiveFeedEntry);
    })
    .on("broadcast", { event: "reaction" }, ({ payload }) => {
      if (payload && typeof payload === "object") callbacks.onReaction(payload as FloatingReaction);
    })
    .on("broadcast", { event: "request-sync" }, ({ payload }) => {
      const req = payload as { requesterClientId?: string } | null;
      if (req?.requesterClientId) {
        callbacks.onRequestSync(req.requesterClientId);
      }
    });

  let isSubscribed = false;
  let currentMember = { ...initialMember };

  channel.subscribe(async status => {
    if (status === "SUBSCRIBED") {
      isSubscribed = true;
      callbacks.onStatusChange("connected");
      await channel.track(currentMember);
      await channel.send({
        type: "broadcast",
        event: "request-sync",
        payload: { requesterClientId: currentMember.clientId }
      });
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      isSubscribed = false;
      callbacks.onStatusChange(
        "error",
        "Could not connect to the live room. Check your internet connection and retry."
      );
    } else if (status === "CLOSED") {
      isSubscribed = false;
      callbacks.onStatusChange("disconnected");
    }
  });

  return {
    roomCode,
    transport: "supabase",
    async updatePresence(member) {
      currentMember = { ...member };
      if (isSubscribed) {
        await channel.track(currentMember);
      }
    },
    async broadcastSync(packet) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "room-state",
        payload: packet
      });
    },
    async sendPrivateSecret(packet) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "private-secret",
        payload: packet
      });
    },
    async sendClientAction(envelope) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "client-action",
        payload: envelope
      });
    },
    async sendChat(entry) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "chat",
        payload: entry
      });
    },
    async sendReaction(reaction) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "reaction",
        payload: reaction
      });
    },
    async requestSync(requesterClientId) {
      if (!isSubscribed) return;
      await channel.send({
        type: "broadcast",
        event: "request-sync",
        payload: { requesterClientId }
      });
    },
    async disconnect() {
      isSubscribed = false;
      try {
        await channel.untrack();
      } catch {
        // Ignore untrack failures on close
      }
      await supabase.removeChannel(channel);
      callbacks.onStatusChange("disconnected");
    }
  };
}

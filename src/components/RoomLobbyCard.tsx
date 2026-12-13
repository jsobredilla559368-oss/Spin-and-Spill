import { useState, type FormEvent } from "react";
import { GENDERS, MAX_NAME_LENGTH, type GenderOption } from "../engine/gameEngine";
import { buildRoomInviteUrl, normalizeRoomCode } from "../multiplayer/permissions";
import type {
  RoomConnectionStatus,
  RoomPresenceMember,
  RoomTransportKind
} from "../multiplayer/roomTypes";

export type SessionLobbyTab = "local" | "create" | "join";

interface RoomLobbyCardProps {
  sessionTab?: SessionLobbyTab;
  onSessionTabChange?: (tab: SessionLobbyTab) => void;
  isInRoom: boolean;
  roomCode: string | null;
  pendingInviteCode: string | null;
  connectionStatus: RoomConnectionStatus;
  connectionError: string;
  transport: RoomTransportKind | null;
  isHost: boolean;
  myClientId: string;
  myName: string;
  isSpectator: boolean;
  members: readonly RoomPresenceMember[];
  hostClientId: string | null;
  onCreateRoom: (name: string, gender: GenderOption) => { ok: boolean; error: string };
  onJoinRoom: (
    roomCode: string,
    name: string,
    gender: GenderOption,
    asSpectator: boolean
  ) => { ok: boolean; error: string };
  onLeaveRoom: () => void;
  onToggleSpectator: (asSpectator: boolean) => void;
}

export function RoomLobbyCard({
  sessionTab,
  onSessionTabChange,
  isInRoom,
  roomCode,
  pendingInviteCode,
  connectionStatus,
  connectionError,
  transport,
  isHost,
  myClientId,
  myName,
  isSpectator,
  members,
  hostClientId,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onToggleSpectator
}: RoomLobbyCardProps) {
  const [internalTab, setInternalTab] = useState<SessionLobbyTab>(() =>
    pendingInviteCode ? "join" : "local"
  );
  const tab = sessionTab ?? internalTab;
  const setTab = (next: SessionLobbyTab) => {
    setInternalTab(next);
    onSessionTabChange?.(next);
  };
  const [nameInput, setNameInput] = useState(myName);
  const [genderInput, setGenderInput] = useState<GenderOption>(GENDERS[0]);
  const [codeInput, setCodeInput] = useState(pendingInviteCode ?? "");
  const [joinSpectator, setJoinSpectator] = useState(false);
  const [localError, setLocalError] = useState("");
  const [copied, setCopied] = useState(false);

  const inviteUrl =
    roomCode && typeof window !== "undefined"
      ? buildRoomInviteUrl(roomCode, window.location.origin, window.location.pathname)
      : "";

  const handleCopyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onCreateRoom(nameInput, genderInput);
    if (!res.ok) {
      setLocalError(res.error);
      return;
    }
    setLocalError("");
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onJoinRoom(codeInput, nameInput, genderInput, joinSpectator);
    if (!res.ok) {
      setLocalError(res.error);
      return;
    }
    setLocalError("");
  };

  if (isInRoom && roomCode) {
    return (
      <section id="room-lobby-active" className="room-lobby-card is-connected" aria-label="Live multiplayer room">
        <div className="room-lobby-head">
          <div className="room-lobby-badges">
            <span className="room-status-pill is-live">
              <span className="online-dot" aria-hidden="true" />
              {connectionStatus === "connecting"
                ? "Connecting..."
                : connectionStatus === "error"
                  ? "Reconnecting"
                  : `Live Room · ${members.length} online`}
            </span>
            <span className="room-role-pill">
              {isHost ? "You are Host" : isSpectator ? "Spectator" : "Connected Player"}
            </span>
            {transport === "local-broadcast" ? (
              <span className="room-transport-pill">Multi-Tab Local</span>
            ) : null}
          </div>

          <button
            type="button"
            id="btn-leave-room"
            className="control-pill"
            onClick={onLeaveRoom}
          >
            <span className="btn-label">Leave room</span>
          </button>
        </div>

        <div className="room-code-bar">
          <div className="room-code-box">
            <span className="small-caps-label">Room Code</span>
            <strong id="active-room-code" className="room-code-value" translate="no">
              {roomCode}
            </strong>
          </div>

          <div className="room-code-actions">
            <button
              type="button"
              id="btn-copy-invite"
              className="btn btn-cobalt"
              onClick={() => void handleCopyInvite()}
            >
              <span className="btn-label">{copied ? "Invite link copied!" : "Copy invite link"}</span>
            </button>
            {!isHost ? (
              <button
                type="button"
                id="btn-toggle-spectator"
                className="btn btn-secondary"
                onClick={() => onToggleSpectator(!isSpectator)}
              >
                <span className="btn-label">
                  {isSpectator ? "Join roster as player" : "Switch to Spectator"}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {connectionError ? (
          <p className="inline-error" role="alert">
            {connectionError}
          </p>
        ) : null}

        <div className="room-members-strip" aria-label="Online friends in room">
          <span className="small-caps-label">Connected devices ({members.length})</span>
          <ul className="room-members-list">
            {members.map(m => (
              <li
                key={m.clientId}
                className={
                  m.clientId === myClientId ? "room-member-chip is-self" : "room-member-chip"
                }
              >
                <span className="online-dot" aria-hidden="true" />
                <span className="room-member-name">{m.name}</span>
                {m.clientId === hostClientId ? (
                  <span className="room-member-tag is-host">Host</span>
                ) : null}
                {m.isSpectator ? <span className="room-member-tag">Watching</span> : null}
                {m.clientId === myClientId ? (
                  <span className="room-member-tag is-you">You</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <p className="section-hint">
          {isHost
            ? "Share the invite link or room code above. Friends appear automatically, and everyone sees every spin, card flip, and reaction live!"
            : "You are synced live with the Host's table. Once the Host starts the game, you will see every move and play your own turns directly from this screen."}
        </p>
      </section>
    );
  }

  return (
    <section id="room-lobby-card" className="room-lobby-card" aria-label="Local or online multiplayer">
      <div className="room-lobby-head">
        <div>
          <h2 className="section-heading">Play mode</h2>
          <p className="section-hint">
            Play together on one screen or open a live Skribbl.io-style room where every friend sees
            each spin, flip, peek, and vote on their own device.
          </p>
        </div>
      </div>

      <div className="room-tab-row" role="group" aria-label="Session type">
        <button
          type="button"
          id="btn-session-local"
          className="control-pill"
          aria-pressed={tab === "local"}
          onClick={() => {
            setTab("local");
            setLocalError("");
          }}
        >
          <span className="btn-label">Local table (1 device)</span>
        </button>
        <button
          type="button"
          id="btn-session-create"
          className="control-pill"
          aria-pressed={tab === "create"}
          onClick={() => {
            setTab("create");
            setLocalError("");
          }}
        >
          <span className="btn-label">Create online room</span>
        </button>
        <button
          type="button"
          id="btn-session-join"
          className="control-pill"
          aria-pressed={tab === "join"}
          onClick={() => {
            setTab("join");
            setLocalError("");
          }}
        >
          <span className="btn-label">Join room code</span>
        </button>
      </div>

      {tab === "create" ? (
        <form id="room-create-form" className="room-form" onSubmit={handleCreateSubmit} noValidate>
          <div className="room-form-grid">
            <input
              type="text"
              id="room-host-name"
              className="compact-input"
              maxLength={MAX_NAME_LENGTH}
              placeholder="Your display name (e.g. Maya)"
              aria-label="Your display name"
              value={nameInput}
              onChange={e => {
                setNameInput(e.target.value);
                if (localError) setLocalError("");
              }}
            />
            <select
              id="room-host-gender"
              className="compact-input"
              aria-label="Your pronoun cue"
              value={genderInput}
              onChange={e => setGenderInput(e.target.value as GenderOption)}
            >
              {GENDERS.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button type="submit" id="btn-create-room-submit" className="btn btn-cobalt">
              <span className="btn-label">Create live room</span>
            </button>
          </div>
          {localError ? (
            <p className="inline-error" role="alert">
              {localError}
            </p>
          ) : null}
        </form>
      ) : tab === "join" ? (
        <form id="room-join-form" className="room-form" onSubmit={handleJoinSubmit} noValidate>
          <div className="room-form-grid is-join">
            <input
              type="text"
              id="room-join-code"
              className="compact-input room-code-input"
              maxLength={6}
              placeholder="Code (e.g. K7M9QP)"
              aria-label="Room code"
              value={codeInput}
              onChange={e => {
                setCodeInput(normalizeRoomCode(e.target.value));
                if (localError) setLocalError("");
              }}
            />
            <input
              type="text"
              id="room-join-name"
              className="compact-input"
              maxLength={MAX_NAME_LENGTH}
              placeholder="Your display name"
              aria-label="Your display name"
              value={nameInput}
              onChange={e => {
                setNameInput(e.target.value);
                if (localError) setLocalError("");
              }}
            />
            <select
              id="room-join-gender"
              className="compact-input"
              aria-label="Your pronoun cue"
              value={genderInput}
              onChange={e => setGenderInput(e.target.value as GenderOption)}
            >
              {GENDERS.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button type="submit" id="btn-join-room-submit" className="btn btn-primary">
              <span className="btn-label">Join live room</span>
            </button>
          </div>

          <div className="room-spectator-row">
            <button
              type="button"
              id="btn-join-as-player"
              className="control-pill"
              aria-pressed={!joinSpectator}
              onClick={() => setJoinSpectator(false)}
            >
              <span className="btn-label">Join as Player</span>
            </button>
            <button
              type="button"
              id="btn-join-as-spectator"
              className="control-pill"
              aria-pressed={joinSpectator}
              onClick={() => setJoinSpectator(true)}
            >
              <span className="btn-label">Watch as Spectator</span>
            </button>
          </div>

          {localError ? (
            <p className="inline-error" role="alert">
              {localError}
            </p>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}

import type { GameMode, Player } from "../engine/gameEngine";

interface RoundRailProps {
  roundNumber: number;
  players: readonly Player[];
  activePlayerId: string | null;
  activeAskerId?: string | null;
  kingPlayerId?: string | null;
  gameMode?: GameMode;
  playedCount: number;
  onlinePlayerIds?: ReadonlySet<string> | null;
  myPlayerId?: string | null;
  hostPlayerId?: string | null;
}

export function RoundRail({
  roundNumber,
  players,
  activePlayerId,
  activeAskerId = null,
  kingPlayerId = null,
  gameMode = "question-deck",
  playedCount,
  onlinePlayerIds = null,
  myPlayerId = null,
  hostPlayerId = null
}: RoundRailProps) {
  const isTod = gameMode === "truth-or-dare";
  const isKings = gameMode === "kings-game";
  const isCarrot = gameMode === "carrot-in-a-box";
  const isSing = gameMode === "sing-with-a-twist";
  const isImpression = gameMode === "the-impressionalist";

  return (
    <div className="round-rail">
      <div className="section-row">
        <h2 className="section-heading">
          Round <span id="round-number">{roundNumber}</span>{" "}
          {isKings
            ? "crowns"
            : isCarrot
              ? "duels"
              : isSing
                ? "setlist"
                : isImpression
                  ? "scenes"
                  : "turns"}
        </h2>
        <span id="round-progress-count" className="tabular-meta">
          {playedCount}/{players.length}{" "}
          {isKings
            ? "reigned"
            : isCarrot
              ? "faced boxes"
              : isSing
                ? "sang"
                : isImpression
                  ? "acted"
                  : isTod
                    ? "answered"
                    : "played"}
        </span>
      </div>

      <ol id="play-roster-list" className="round-rail-list" aria-label="Round player progress">
        {players.map((player, index) => {
          const isKing = Boolean(isKings && kingPlayerId && player.id === kingPlayerId);
          const isActive = player.id === activePlayerId;
          const isAsker = Boolean(activeAskerId && player.id === activeAskerId && !isActive);
          const isDone = player.playedThisRound;
          const stepCls = isKing
            ? "rail-step is-king"
            : isActive
              ? "rail-step is-active"
              : isAsker
                ? "rail-step is-asker"
                : isDone
                  ? "rail-step is-done"
                  : "rail-step";

          const suffix = isKings
            ? isKing
              ? " (King)"
              : isDone
                ? " (reigned)"
                : ""
            : isCarrot
              ? isActive
                ? " (deciding)"
                : isAsker
                  ? " (bluffing)"
                  : isDone
                    ? " (done)"
                    : ""
              : isSing
                ? isActive
                  ? " (singing)"
                  : isDone
                    ? " (sung)"
                    : ""
                : isImpression
                  ? isActive
                    ? " (on set)"
                    : isDone
                      ? " (acted)"
                      : ""
                  : isTod
                ? isActive
                  ? " (answering)"
                  : isAsker
                    ? " (asking)"
                    : isDone
                      ? " (done)"
                      : ""
                : isActive
                  ? " (active)"
                  : isDone
                    ? " (done)"
                    : "";

          const isOnline = onlinePlayerIds ? onlinePlayerIds.has(player.id) : false;
          const isSelf = Boolean(myPlayerId && player.id === myPlayerId);
          const isRoomHostSeat = Boolean(hostPlayerId && player.id === hostPlayerId);

          return (
            <li key={player.id} className={stepCls}>
              <span className="rail-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {onlinePlayerIds ? (
                <span
                  className={isOnline ? "online-dot" : "online-dot is-offline"}
                  title={isOnline ? "Online" : "Offline"}
                  aria-hidden="true"
                />
              ) : null}
              <span>
                {player.name}
                {suffix}
              </span>
              {isSelf ? <span className="rail-you-pill">You</span> : null}
              {isRoomHostSeat && onlinePlayerIds ? (
                <span className="rail-host-pill">Host</span>
              ) : null}
              {gameMode === "question-deck" && player.shields > 0 ? (
                <span className="rail-shield-pill" title={`${player.name} holds ${player.shields} Golden Shield (carries across rounds)`}>
                  Shield x{player.shields}
                </span>
              ) : null}
              {gameMode === "question-deck" && player.deflects > 0 ? (
                <span className="rail-deflect-pill" title={`${player.name} holds ${player.deflects} Power Deflect card (carries across rounds)`}>
                  Deflect x{player.deflects}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

import type { GameMode, Player } from "../engine/gameEngine";

interface RoundRailProps {
  roundNumber: number;
  players: readonly Player[];
  activePlayerId: string | null;
  activeAskerId?: string | null;
  gameMode?: GameMode;
  playedCount: number;
}

export function RoundRail({
  roundNumber,
  players,
  activePlayerId,
  activeAskerId = null,
  gameMode = "question-deck",
  playedCount
}: RoundRailProps) {
  const isTod = gameMode === "truth-or-dare";

  return (
    <div className="round-rail">
      <div className="section-row">
        <h2 className="section-heading">
          Round <span id="round-number">{roundNumber}</span> turns
        </h2>
        <span id="round-progress-count" className="tabular-meta">
          {playedCount}/{players.length} {isTod ? "answered" : "played"}
        </span>
      </div>

      <ol id="play-roster-list" className="round-rail-list" aria-label="Round player progress">
        {players.map((player, index) => {
          const isActive = player.id === activePlayerId;
          const isAsker = Boolean(activeAskerId && player.id === activeAskerId && !isActive);
          const isDone = player.playedThisRound;
          const stepCls = isActive
            ? "rail-step is-active"
            : isAsker
              ? "rail-step is-asker"
              : isDone
                ? "rail-step is-done"
                : "rail-step";

          const suffix = isTod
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

          return (
            <li key={player.id} className={stepCls}>
              <span className="rail-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                {player.name}
                {suffix}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

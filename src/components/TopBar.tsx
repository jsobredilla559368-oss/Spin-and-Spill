import { useState } from "react";
import { cycleSoundLevel, type SoundLevel } from "../audio/soundEngine";
import type { PlaySetting } from "../engine/gameEngine";
import { buildRoomInviteUrl } from "../multiplayer/permissions";

interface TopBarProps {
  screen: "error" | "setup" | "play";
  canStart: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  playSetting: PlaySetting;
  soundLevel: SoundLevel;
  theme: "light" | "dark";
  onlineRoomCode?: string | null;
  onlineCount?: number;
  isRoomHost?: boolean;
  onLeaveRoom?: () => void;
  onSwitchScreen: () => void;
  onOpenGuide: () => void;
  onTogglePenalties: () => void;
  onTogglePlaySetting: () => void;
  onCycleSound: () => void;
  onToggleTheme: () => void;
}

const SOUND_LABELS: Record<SoundLevel, string> = {
  loud: "Sound: Loud",
  soft: "Sound: Soft",
  off: "Sound: Off"
};

export function TopBar({
  screen,
  canStart,
  isSpinning,
  penaltiesEnabled,
  playSetting,
  soundLevel,
  theme,
  onlineRoomCode = null,
  onlineCount = 0,
  isRoomHost = true,
  onLeaveRoom,
  onSwitchScreen,
  onOpenGuide,
  onTogglePenalties,
  onTogglePlaySetting,
  onCycleSound,
  onToggleTheme
}: TopBarProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const inOnlineRoom = Boolean(onlineRoomCode);
  const showModeButton =
    (!inOnlineRoom || isRoomHost) && (screen === "play" || (screen === "setup" && canStart));
  const showGuideButton = screen === "setup" || screen === "play";
  const nextSoundLevel = cycleSoundLevel(soundLevel);

  const handleCopyRoomLink = async () => {
    if (!onlineRoomCode || typeof window === "undefined") return;
    try {
      const url = buildRoomInviteUrl(onlineRoomCode, window.location.origin, window.location.pathname);
      await navigator.clipboard.writeText(url);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <svg
            className="brand-mark"
            width="32"
            height="32"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="14" cy="14" r="12.5" fill="#FFF7E6" stroke="#18181B" strokeWidth="2" />
            <path d="M14 14 L14 2 A12 12 0 0 1 26 14 Z" fill="#D93218" />
            <path d="M14 14 L26 14 A12 12 0 0 1 14 26 Z" fill="#FFB703" />
            <path d="M14 14 L14 26 A12 12 0 0 1 2 14 Z" fill="#1D4ED8" />
            <path d="M14 14 L2 14 A12 12 0 0 1 14 2 Z" fill="#047857" />
            <circle cx="14" cy="14" r="3.4" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.6" />
          </svg>
          <span className="brand-wordmark" translate="no">
            Spin &amp; Know
          </span>
        </div>

        <nav className="header-controls" aria-label="Game controls">
          {inOnlineRoom && onlineRoomCode ? (
            <>
              <button
                type="button"
                id="btn-topbar-room-copy"
                className="control-pill is-room-live"
                title="Copy live room invite link"
                onClick={() => void handleCopyRoomLink()}
              >
                <span className="online-dot" aria-hidden="true" />
                <span className="btn-label">
                  {copiedCode ? "Link copied!" : `Room ${onlineRoomCode} · ${onlineCount}`}
                </span>
              </button>
              {onLeaveRoom ? (
                <button
                  type="button"
                  id="btn-topbar-leave-room"
                  className="control-pill"
                  onClick={onLeaveRoom}
                >
                  <span className="btn-label">Leave</span>
                </button>
              ) : null}
            </>
          ) : null}

          {showModeButton ? (
            <button
              type="button"
              id="btn-nav-mode"
              className="control-pill"
              disabled={isSpinning}
              onClick={onSwitchScreen}
            >
              <span className="btn-label">
                {screen === "play" ? "Edit players" : "Back to wheel"}
              </span>
            </button>
          ) : null}

          {showGuideButton ? (
            <button
              type="button"
              id="btn-open-guide"
              className="control-pill"
              disabled={isSpinning}
              onClick={onOpenGuide}
            >
              <span className="btn-label">Guide</span>
            </button>
          ) : null}

          <button
            type="button"
            id="btn-toggle-sound"
            className="control-pill"
            aria-pressed={soundLevel !== "off"}
            aria-label={`${SOUND_LABELS[soundLevel]}. Click to switch to ${SOUND_LABELS[nextSoundLevel]}.`}
            onClick={onCycleSound}
          >
            <span className="btn-label">{SOUND_LABELS[soundLevel]}</span>
          </button>

          <button
            type="button"
            id="btn-toggle-play-setting"
            className="control-pill"
            aria-pressed={playSetting === "remote"}
            onClick={onTogglePlaySetting}
          >
            <span className="btn-label">
              {playSetting === "remote" ? "Call mode: On" : "Call mode: Off"}
            </span>
          </button>

          <button
            type="button"
            id="btn-toggle-penalties"
            className="control-pill"
            aria-pressed={penaltiesEnabled}
            onClick={onTogglePenalties}
          >
            <span className="btn-label">
              {penaltiesEnabled ? "Penalties: On" : "Penalties: Off"}
            </span>
          </button>

          <button
            type="button"
            id="btn-toggle-theme"
            className="control-pill"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={onToggleTheme}
          >
            <span className="btn-label">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

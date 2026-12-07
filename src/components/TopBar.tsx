interface TopBarProps {
  screen: "error" | "setup" | "play";
  canStart: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  soundEnabled: boolean;
  theme: "light" | "dark";
  onSwitchScreen: () => void;
  onOpenGuide: () => void;
  onTogglePenalties: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
}

export function TopBar({
  screen,
  canStart,
  isSpinning,
  penaltiesEnabled,
  soundEnabled,
  theme,
  onSwitchScreen,
  onOpenGuide,
  onTogglePenalties,
  onToggleSound,
  onToggleTheme
}: TopBarProps) {
  const showModeButton = screen === "play" || (screen === "setup" && canStart);
  const showGuideButton = screen === "setup" || screen === "play";

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <svg
            className="brand-mark"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="14"
              cy="14"
              r="12.5"
              fill="var(--bg-card)"
              stroke="var(--border-stone)"
              strokeWidth="1.5"
            />
            <path d="M14 14 L14 2 A12 12 0 0 1 25.4 10.3 Z" fill="var(--accent)" />
            <path d="M14 14 L25.4 10.3 A12 12 0 0 1 19 24.9 Z" fill="var(--slice-stone-bg)" />
            <circle cx="14" cy="14" r="2.5" fill="var(--text-primary)" />
          </svg>
          <span className="brand-wordmark" translate="no">
            Spin &amp; Know
          </span>
        </div>

        <nav className="header-controls" aria-label="Game controls">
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
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            <span className="btn-label">{soundEnabled ? "Sound: On" : "Sound: Off"}</span>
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

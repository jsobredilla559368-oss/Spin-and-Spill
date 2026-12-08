import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SingSongItem, SingTwistItem } from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { buildYoutubeEmbedUrl, buildYoutubeKaraokeSearchUrl } from "../utils/youtube";

interface KaraokePlayerProps {
  singerName: string;
  song: SingSongItem;
  twist: SingTwistItem;
  autoplay: boolean;
  penaltiesEnabled: boolean;
  onToggleAutoplay: () => void;
  onOverrideYoutubeLink: (rawInput: string) => { ok: boolean; error: string };
  onNailedIt: () => void;
  onStageFright: () => void;
}

export function KaraokePlayer({
  singerName,
  song,
  twist,
  autoplay,
  penaltiesEnabled,
  onToggleAutoplay,
  onOverrideYoutubeLink,
  onNailedIt,
  onStageFright
}: KaraokePlayerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isTheater, setIsTheater] = useState(false);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkInput, setLinkInput] = useState("");
  const [linkError, setLinkError] = useState("");
  const linkInputRef = useRef<HTMLInputElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const prevAutoplayRef = useRef(autoplay);
  const retryPlayTimerRef = useRef<number | null>(null);

  const activeVideoId = song.youtubeId ?? null;

  // Snapshot autoplay per mounted video so toggling Autoplay mid-song never reloads the iframe
  const autoplaySnapshotRef = useRef<{ videoId: string | null; autoplay: boolean }>({
    videoId: activeVideoId,
    autoplay
  });
  if (autoplaySnapshotRef.current.videoId !== activeVideoId) {
    autoplaySnapshotRef.current = { videoId: activeVideoId, autoplay };
  }

  const pageOrigin = typeof window !== "undefined" ? window.location.origin : undefined;
  const embedUrl = activeVideoId
    ? buildYoutubeEmbedUrl(activeVideoId, {
        autoplay: autoplaySnapshotRef.current.autoplay,
        enableJsApi: true,
        origin: pageOrigin
      })
    : null;
  const searchUrl = buildYoutubeKaraokeSearchUrl(song.title, song.artist);

  const sendYoutubeCommand = (func: "playVideo" | "pauseVideo") => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "https://www.youtube.com"
      );
    } catch {
      // Ignore cross-origin postMessage restrictions
    }
  };

  useEffect(() => {
    return () => {
      if (retryPlayTimerRef.current !== null) {
        window.clearTimeout(retryPlayTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!prevAutoplayRef.current && autoplay && embedUrl) {
      sendYoutubeCommand("playVideo");
    }
    prevAutoplayRef.current = autoplay;
  }, [autoplay, embedUrl]);

  const handleIframeLoad = () => {
    if (!autoplay) return;
    sendYoutubeCommand("playVideo");
    if (retryPlayTimerRef.current !== null) {
      window.clearTimeout(retryPlayTimerRef.current);
    }
    retryPlayTimerRef.current = window.setTimeout(() => {
      sendYoutubeCommand("playVideo");
      retryPlayTimerRef.current = null;
    }, 500);
  };

  useEffect(() => {
    setShowLinkForm(false);
    setLinkInput("");
    setLinkError("");
  }, [song.id, activeVideoId]);

  useEffect(() => {
    if (!isTheater) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTheater(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isTheater]);

  useEffect(() => {
    if (showLinkForm) {
      linkInputRef.current?.focus();
    }
  }, [showLinkForm]);

  const handleSubmitLink = (event: FormEvent) => {
    event.preventDefault();
    const res = onOverrideYoutubeLink(linkInput);
    if (!res.ok) {
      setLinkError(res.error);
      return;
    }
    setLinkError("");
    setLinkInput("");
    setShowLinkForm(false);
  };

  const handleFinishNailed = () => {
    setIsTheater(false);
    onNailedIt();
  };

  const handleFinishStageFright = () => {
    setIsTheater(false);
    onStageFright();
  };

  const isLinkFormVisible = showLinkForm || !embedUrl;

  return (
    <motion.section
      id="karaoke-player-section"
      className={isTheater ? "karaoke-stage-shell is-theater" : "karaoke-stage-shell"}
      aria-label={`Karaoke player for ${song.title}`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
    >
      {isTheater ? (
        <div
          className="karaoke-theater-backdrop"
          aria-hidden="true"
          onClick={() => setIsTheater(false)}
        />
      ) : null}

      <div className="karaoke-stage-inner">
        {/* Pinned Trophy Gold Twist Banner directly above the 16:9 lyrics frame */}
        <div className="karaoke-pinned-twist">
          <div className="karaoke-twist-copy">
            <div className="karaoke-twist-meta-row">
              <span className="karaoke-badge-twist">Twist · {twist.category}</span>
              <span className="karaoke-song-chip">
                {singerName} sings <strong>{song.title}</strong> ({song.artist})
              </span>
            </div>
            <p className="karaoke-twist-title">{twist.title}</p>
            <p className="karaoke-twist-text">{twist.text}</p>
          </div>

          <button
            type="button"
            id="btn-karaoke-theater"
            className="btn btn-secondary karaoke-theater-btn"
            aria-pressed={isTheater}
            onClick={() => setIsTheater(prev => !prev)}
          >
            <svg
              className="karaoke-btn-icon"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {isTheater ? (
                <>
                  <polyline points="8 4 8 8 4 8" />
                  <polyline points="12 16 12 12 16 12" />
                  <polyline points="16 8 12 8 12 4" />
                  <polyline points="4 12 8 12 8 16" />
                </>
              ) : (
                <>
                  <polyline points="4 8 4 4 8 4" />
                  <polyline points="16 12 16 16 12 16" />
                  <polyline points="12 4 16 4 16 8" />
                  <polyline points="8 16 4 16 4 12" />
                </>
              )}
            </svg>
            <span className="btn-label">{isTheater ? "Exit theater" : "Expand theater"}</span>
          </button>
        </div>

        {/* Single-instance 16:9 YouTube Karaoke IFrame (never unmounts when toggling Theater mode) */}
        <div className="karaoke-frame-box">
          {embedUrl && activeVideoId ? (
            <iframe
              ref={iframeRef}
              key={activeVideoId}
              id="karaoke-youtube-iframe"
              className="karaoke-iframe"
              src={embedUrl}
              title={`YouTube Karaoke lyrics for ${song.title} by ${song.artist}`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onLoad={handleIframeLoad}
            />
          ) : (
            <div className="karaoke-empty-fallback">
              <p className="karaoke-empty-title">No karaoke video linked for "{song.title}" yet</p>
              <p className="karaoke-empty-copy">
                Open YouTube karaoke search in a new tab or paste any YouTube video link below to
                sing with on-screen lyrics right here.
              </p>
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
              >
                <span className="btn-label">Open Karaoke Search on YouTube</span>
              </a>
            </div>
          )}
        </div>

        {/* Compact Karaoke Controls Toolbar */}
        <div className="karaoke-toolbar">
          <div className="karaoke-toolbar-left">
            <button
              type="button"
              id="btn-karaoke-autoplay"
              className="control-pill"
              aria-pressed={autoplay}
              title="Auto-start YouTube karaoke when future songs roll (where browser allows)"
              onClick={onToggleAutoplay}
            >
              <span className="btn-label">Autoplay: {autoplay ? "On" : "Off"}</span>
            </button>

            {embedUrl ? (
              <button
                type="button"
                id="btn-karaoke-swap-link"
                className="control-pill"
                aria-expanded={showLinkForm}
                onClick={() => {
                  setShowLinkForm(prev => !prev);
                  setLinkError("");
                }}
              >
                <span className="btn-label">
                  {showLinkForm ? "Hide link box" : "Use another YouTube link"}
                </span>
              </button>
            ) : null}
          </div>

          <a
            id="btn-karaoke-youtube-search"
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="control-pill karaoke-ext-link"
          >
            <span className="btn-label">Find another version on YouTube</span>
            <svg
              className="karaoke-btn-icon"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M11 4h5v5" />
              <path d="M16 4l-7 7" />
              <path d="M14 11v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
            </svg>
          </a>
        </div>

        {/* Paste-your-own YouTube link override form */}
        {isLinkFormVisible ? (
          <form className="karaoke-link-form" onSubmit={handleSubmitLink} noValidate>
            <div className="karaoke-link-row">
              <input
                ref={linkInputRef}
                type="url"
                id="karaoke-link-input"
                className="compact-input"
                placeholder="Paste YouTube URL (youtube.com/watch?v=... or youtu.be/...)"
                aria-label="YouTube karaoke video URL or ID"
                value={linkInput}
                onChange={e => {
                  setLinkInput(e.target.value);
                  if (linkError) setLinkError("");
                }}
              />
              <button type="submit" id="btn-karaoke-load-link" className="btn btn-gold">
                <span className="btn-label">Load video</span>
              </button>
            </div>
            {linkError ? (
              <p className="inline-error" role="alert">
                {linkError}
              </p>
            ) : null}
          </form>
        ) : null}

        {/* Theater-only quick finish buttons so singers can wrap up without leaving Theater view */}
        {isTheater ? (
          <div className="karaoke-theater-actions">
            <button
              type="button"
              id="btn-karaoke-theater-nailed"
              className="btn btn-primary"
              onClick={handleFinishNailed}
            >
              <span className="btn-label">Nailed it!</span>
            </button>
            <button
              type="button"
              id="btn-karaoke-theater-forfeit"
              className="btn btn-secondary"
              onClick={handleFinishStageFright}
            >
              <span className="btn-label">
                {penaltiesEnabled ? "Stage fright (Forfeit)" : "Pass turn"}
              </span>
            </button>
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}

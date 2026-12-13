import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  REACTION_OPTIONS,
  type LiveFeedEntry,
  type ReactionCode,
  type RoomPresenceMember
} from "../multiplayer/roomTypes";

interface LiveRoomPanelProps {
  roomCode: string;
  members: readonly RoomPresenceMember[];
  feed: readonly LiveFeedEntry[];
  onSendChat: (text: string) => void;
  onSendReaction: (code: ReactionCode) => void;
}

export function LiveRoomPanel({
  roomCode,
  members,
  feed,
  onSendChat,
  onSendReaction
}: LiveRoomPanelProps) {
  const [chatInput, setChatInput] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastSeenCount, setLastSeenCount] = useState(feed.length);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
    if (mobileOpen) {
      setLastSeenCount(feed.length);
    }
  }, [feed.length, mobileOpen]);

  const unreadCount = mobileOpen ? 0 : Math.max(0, feed.length - lastSeenCount);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    onSendChat(clean);
    setChatInput("");
  };

  return (
    <>
      {/* Mobile toggle button */}
      <div className="live-feed-mobile-bar">
        <button
          type="button"
          id="btn-toggle-live-feed"
          className="btn btn-cobalt live-feed-mobile-trigger"
          aria-expanded={mobileOpen}
          onClick={() => {
            setMobileOpen(prev => {
              const next = !prev;
              if (next) setLastSeenCount(feed.length);
              return next;
            });
          }}
        >
          <span className="btn-label">
            Live Feed &amp; Chat ({members.length} online)
            {unreadCount > 0 ? ` · ${unreadCount} new` : ""}
          </span>
        </button>

        <div className="reaction-bar is-compact" role="group" aria-label="Quick live reactions">
          {REACTION_OPTIONS.map(opt => (
            <button
              key={`mob-rx-${opt.code}`}
              type="button"
              className={`reaction-chip is-${opt.code}`}
              onClick={() => onSendReaction(opt.code)}
            >
              <span className="btn-label">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <aside
        id="live-room-panel"
        className={mobileOpen ? "live-room-panel is-mobile-open" : "live-room-panel"}
        aria-label="Live room feed and chat"
      >
        <div className="live-panel-head">
          <div className="live-panel-title-wrap">
            <span className="online-dot" aria-hidden="true" />
            <h2 className="section-heading">Live Table</h2>
            <span className="tabular-meta">
              {roomCode} · {members.length} online
            </span>
          </div>
          <button
            type="button"
            className="control-pill live-panel-close-btn"
            onClick={() => setMobileOpen(false)}
          >
            <span className="btn-label">Close</span>
          </button>
        </div>

        <div className="reaction-bar" role="group" aria-label="Send live reaction">
          {REACTION_OPTIONS.map(opt => (
            <button
              key={`rx-${opt.code}`}
              type="button"
              id={`btn-react-${opt.code}`}
              className={`reaction-chip is-${opt.code}`}
              onClick={() => onSendReaction(opt.code)}
            >
              <span className="btn-label">{opt.label}</span>
            </button>
          ))}
        </div>

        <div ref={listRef} id="live-feed-list" className="live-feed-list" role="log" aria-live="polite">
          {feed.length === 0 ? (
            <p className="live-feed-empty">
              Every wheel spin, card flip, shield block, and chat message shows up here live.
            </p>
          ) : (
            feed.map(entry => (
              <div key={entry.id} className={`live-feed-item is-${entry.kind}`}>
                {entry.kind === "chat" ? (
                  <>
                    <strong className="live-feed-sender">{entry.senderName}:</strong>{" "}
                    <span>{entry.text}</span>
                  </>
                ) : entry.kind === "action" ? (
                  <>
                    <span className="live-feed-tag">LIVE</span>{" "}
                    <span>{entry.text}</span>
                  </>
                ) : (
                  <span className="live-feed-system">{entry.text}</span>
                )}
              </div>
            ))
          )}
        </div>

        <form id="live-chat-form" className="live-chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            id="live-chat-input"
            className="compact-input"
            maxLength={140}
            autoComplete="off"
            placeholder="Say something to the room..."
            aria-label="Room chat message"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
          />
          <button type="submit" id="btn-send-chat" className="btn btn-primary live-chat-send">
            <span className="btn-label">Send</span>
          </button>
        </form>
      </aside>
    </>
  );
}

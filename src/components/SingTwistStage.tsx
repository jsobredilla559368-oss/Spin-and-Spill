import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type {
  FunModesConfig,
  PenaltyItem,
  Player,
  SingSongItem,
  SingTwistItem,
  SingTwistState,
  SingVibe,
  VoteCounts
} from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";
import { KaraokePlayer } from "./KaraokePlayer";
import { PenaltyBadges } from "./PenaltyBadges";
import type { LiveVoteState } from "../multiplayer/roomTypes";
import { SingSlotMachine } from "./SingSlotMachine";
import { TimerRing } from "./TimerRing";
import { VoteCard } from "./VoteCard";

interface SingTwistStageProps {
  players: readonly Player[];
  singState: SingTwistState | null;
  songs: readonly SingSongItem[];
  twists: readonly SingTwistItem[];
  selectedSingVibe: SingVibe;
  activeSongPoolCount: number;
  currentPenalty: PenaltyItem | null;
  remoteMode?: boolean;
  onlineMode?: boolean;
  myClientId?: string;
  onlineCount?: number;
  liveVotes?: LiveVoteState | null;
  canRevealVote?: boolean;
  onCastOnlineVote?: (choice: keyof VoteCounts) => void;
  onRevealOnlineVote?: () => void;
  awaitingVote: boolean;
  isSpinning: boolean;
  penaltiesEnabled: boolean;
  funModes: FunModesConfig;
  karaokeAutoplay: boolean;
  onPullLever: () => void;
  onRollComplete: () => void;
  onRerollSong: () => void;
  onToggleKaraokeAutoplay: () => void;
  onOverrideYoutubeLink: (rawInput: string) => { ok: boolean; error: string };
  onNailedIt: () => void;
  onStageFright: () => void;
  onCompleteVote: (votes: VoteCounts) => void;
  onSkipVote: () => void;
  onPenaltyDone: () => void;
  onSwapPenalty: () => void;
}

export function SingTwistStage({
  players,
  singState,
  songs,
  twists,
  selectedSingVibe,
  activeSongPoolCount,
  currentPenalty,
  remoteMode = false,
  onlineMode = false,
  myClientId = "",
  onlineCount = 0,
  liveVotes = null,
  canRevealVote = true,
  onCastOnlineVote,
  onRevealOnlineVote,
  awaitingVote,
  isSpinning,
  penaltiesEnabled,
  funModes,
  karaokeAutoplay,
  onPullLever,
  onRollComplete,
  onRerollSong,
  onToggleKaraokeAutoplay,
  onOverrideYoutubeLink,
  onNailedIt,
  onStageFright,
  onCompleteVote,
  onSkipVote,
  onPenaltyDone,
  onSwapPenalty
}: SingTwistStageProps) {
  const prefersReducedMotion = useReducedMotion();

  const singer = singState?.singerId
    ? players.find(p => p.id === singState.singerId) ?? null
    : null;
  const phase = singState?.phase ?? "idle";

  // Keep ready-to-pull, rolling, and perform on one stable cardKey so the Slot Machine never unmounts mid-roll!
  const cardKey = awaitingVote
    ? `sing-vote-${singState?.performanceNumber ?? 0}`
    : currentPenalty
      ? `sing-penalty-${currentPenalty.id}`
      : isSpinning
        ? "sing-wheel-spinning"
        : phase === "idle"
          ? "sing-idle"
          : `sing-machine-${singState?.performanceNumber ?? 0}`;

  const cardMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: REDUCED_OPACITY_TRANSITION
      }
    : {
        initial: { opacity: 0, y: 18, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.16 } },
        transition: SPRING_SNAPPY
      };

  const renderCard = () => {
    if (awaitingVote) {
      return (
        <VoteCard
          key={cardKey}
          speakerLabel={singer?.name ?? "That performance"}
          onlineMode={onlineMode}
          liveVotes={liveVotes}
          myClientId={myClientId}
          onlineCount={onlineCount}
          canReveal={canRevealVote}
          onCastOnlineVote={onCastOnlineVote}
          onRevealOnlineVote={onRevealOnlineVote}
          onCompleteVote={onCompleteVote}
          onSkipVote={onSkipVote}
        />
      );
    }

    if (currentPenalty) {
      return (
        <motion.article
          key={cardKey}
          id="sing-penalty-card"
          className={
            currentPenalty.tier === "doom"
              ? "card card-prompt card-penalty is-doom-grade"
              : "card card-prompt card-penalty"
          }
          aria-live="polite"
          {...cardMotion}
        >
          <div className="penalty-card-head">
            <span className="prompt-meta">
              Stage Fright Forfeit / {currentPenalty.type === "physical" ? "Physical" : "Spoken"}
            </span>
            <PenaltyBadges penalty={currentPenalty} remoteMode={remoteMode} />
          </div>

          <p className="player-turn-cue">
            <strong>{singer?.name ?? "Singer"}</strong> passed the mic and draws a lighthearted
            forfeit:
          </p>

          <p className="question-text-static">{currentPenalty.text}</p>

          <div className="card-actions">
            <button
              type="button"
              id="btn-sing-penalty-done"
              className="btn btn-primary"
              onClick={onPenaltyDone}
            >
              <span className="btn-label">Forfeit done</span>
            </button>
            {currentPenalty.type === "physical" ? (
              <button
                type="button"
                id="btn-sing-penalty-swap"
                className="btn btn-secondary"
                onClick={onSwapPenalty}
              >
                <span className="btn-label">Swap for spoken</span>
              </button>
            ) : null}
          </div>
        </motion.article>
      );
    }

    if (isSpinning || phase === "idle" || !singState || !singer) {
      return (
        <motion.article
          key={cardKey}
          id="sing-stage-card"
          className="card card-prompt card-sing-berry"
          aria-live="polite"
          {...cardMotion}
        >
          <div className="prompt-header">
            <span className="prompt-meta">
              Sing with a Twist / {selectedSingVibe} ({activeSongPoolCount} songs)
            </span>
          </div>
          <h2 className="question-text-static">
            {isSpinning
              ? "Spinning to pick who takes the mic…"
              : "Spin the wheel to choose the next singer"}
          </h2>

          <SingSlotMachine
            songs={songs}
            twists={twists}
            currentSong={null}
            currentTwist={null}
            phase="idle"
            rollNonce={0}
            rollScope="both"
            compact
          />

          <p className="status-copy">
            Once the wheel picks a singer, it docks aside and the 2-reel arcade slot machine rolls a
            Song and a wild Twist, then opens a ready-to-play YouTube karaoke video with on-screen
            lyrics! Don't know the song? You get 1 free Song Re-roll while the Twist stays locked.
          </p>
        </motion.article>
      );
    }

    const isPerform = phase === "perform" && singState.currentSong && singState.currentTwist;
    const isRolling = phase === "rolling";

    return (
      <motion.article
        key={cardKey}
        id="sing-stage-card"
        className="card card-prompt card-sing-berry"
        aria-live="polite"
        {...cardMotion}
      >
        <div className="prompt-header">
          <span className="prompt-meta">
            Performance {singState.performanceNumber} / {selectedSingVibe}
          </span>
        </div>

        <div className="sing-singer-banner">
          <h2 className="sing-singer-heading">{singer.name} takes the mic!</h2>
          <p className="status-copy">
            {phase === "ready-to-pull"
              ? "Drag the arcade lever down (or tap Pull lever) to roll your Song and Twist!"
              : isRolling
                ? singState.lastRollScope === "song-only"
                  ? "Rolling a fresh song while keeping your Twist locked…"
                  : "Spinning Reel 1 (Song) and Reel 2 (Twist)…"
                : "Belt out the chorus with your twist! Hit Nailed it! when you finish."}
          </p>
        </div>

        <SingSlotMachine
          songs={songs}
          twists={twists}
          currentSong={singState.currentSong}
          currentTwist={singState.currentTwist}
          phase={phase}
          rollNonce={singState.rollNonce}
          rollScope={singState.lastRollScope}
          onPullLever={onPullLever}
          onRollComplete={onRollComplete}
        />

        {phase === "ready-to-pull" ? (
          <div className="card-actions">
            <button
              type="button"
              id="btn-sing-pull-lever"
              className="btn btn-berry btn-block"
              onClick={onPullLever}
            >
              <span className="btn-label">Pull lever to roll Song &amp; Twist!</span>
            </button>
          </div>
        ) : null}

        {isPerform && singState.currentSong && singState.currentTwist ? (
          <>
            <KaraokePlayer
              singerName={singer.name}
              song={singState.currentSong}
              twist={singState.currentTwist}
              autoplay={karaokeAutoplay}
              penaltiesEnabled={penaltiesEnabled}
              onToggleAutoplay={onToggleKaraokeAutoplay}
              onOverrideYoutubeLink={onOverrideYoutubeLink}
              onNailedIt={onNailedIt}
              onStageFright={onStageFright}
            />

            {funModes.timer ? (
              <TimerRing
                key={`sing-timer-${singState.performanceNumber}-${singState.rollNonce}`}
                resetKey={`sing-timer-${singState.performanceNumber}-${singState.rollNonce}`}
                durationSeconds={funModes.timerSeconds}
                expiredMessage="Chorus clock is up! Nailed it or stage fright?"
              />
            ) : null}

            <div className="card-actions">
              <button
                type="button"
                id="btn-sing-nailed"
                className="btn btn-primary"
                onClick={onNailedIt}
              >
                <span className="btn-label">Nailed it!</span>
              </button>

              {singState.songRerollsLeft > 0 ? (
                <button
                  type="button"
                  id="btn-sing-reroll"
                  className="btn btn-gold"
                  onClick={onRerollSong}
                >
                  <span className="btn-label">Re-roll song (1 left · Twist stays)</span>
                </button>
              ) : null}

              <button
                type="button"
                id="btn-sing-forfeit"
                className="btn btn-secondary"
                onClick={onStageFright}
              >
                <span className="btn-label">
                  {penaltiesEnabled ? "Stage fright (Forfeit)" : "Pass turn"}
                </span>
              </button>
            </div>
          </>
        ) : null}
      </motion.article>
    );
  };

  return (
    <div className="deck-slot">
      <AnimatePresence mode="wait">{renderCard()}</AnimatePresence>
    </div>
  );
}

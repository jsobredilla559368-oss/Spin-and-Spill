import { motion, useReducedMotion } from "framer-motion";
import type {
  Player,
  WildcardCardItem,
  WildcardTier,
  WildcardTurnState
} from "../engine/gameEngine";
import { REDUCED_OPACITY_TRANSITION, SPRING_SNAPPY } from "../motion/presets";

interface WildcardCasinoStageProps {
  players: readonly Player[];
  wildcardState: WildcardTurnState;
  penaltiesEnabled: boolean;
  onFlipCard: () => void;
  onResolveCard: (choice?: "penalty" | "questions") => void;
  onAssignVictim: (targetPlayerId: string) => void;
  onUseShield: () => void;
}

const TIER_LABELS: Record<WildcardTier, string> = {
  vip: "VIP Gold Card",
  action: "UNO Action Card",
  curse: "Table Curse",
  doom: "Card of Doom",
  jackpot: "Royal Sapphire Jackpot"
};

function TierCrest({ tier }: { tier: WildcardTier }) {
  if (tier === "jackpot") {
    return (
      <svg className="casino-crest-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon
          points="18,12 46,12 58,26 32,56 6,26"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <polyline
          points="6,26 58,26"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <polyline
          points="18,12 24,26 32,56 40,26 46,12"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (tier === "vip") {
    return (
      <svg className="casino-crest-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M32 6L52 14V30C52 43.5 43.2 53.5 32 58C20.8 53.5 12 43.5 12 30V14L32 6Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M21 36L24 23L32 29L40 23L43 36H21Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (tier === "doom") {
    return (
      <svg className="casino-crest-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon
          points="32,6 58,32 32,58 6,32"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <polygon
          points="32,16 48,32 32,48 16,32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M32 22V35M32 41.5V42"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (tier === "curse") {
    return (
      <svg className="casino-crest-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r="23"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="3.2"
        />
        <path
          d="M16 32C20.5 23 26 19 32 19C38 19 43.5 23 48 32C43.5 41 38 45 32 45C26 45 20.5 41 16 32Z"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="6" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className="casino-crest-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="10"
        y="10"
        width="44"
        height="44"
        rx="12"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="3.2"
      />
      <path
        d="M21 27H43M43 27L36 20M43 27L36 34M43 39H21M21 39L28 32M21 39L28 46"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getResolveLabel(
  card: WildcardCardItem,
  penaltiesEnabled: boolean,
  hasShieldedRivals: boolean
): string {
  switch (card.mechanic) {
    case "grant-shield":
      return "Claim Golden Shield";
    case "skip-safe":
      return "Take VIP Safe Pass";
    case "dealers-choice":
    case "pass-to-friend":
      return "Choose who answers";
    case "doom-roulette":
      return "Choose Doom target";
    case "draw-two":
      return "Start +2 Questions";
    case "draw-four":
      return "Start +4 Hot Seat";
    case "reverse-neighbor":
      return "Reverse to next player";
    case "group-all-in":
      return "Deal Table Question";
    case "swap-level":
      return "Shift Level & Deal";
    case "curse-question":
      return "Accept Curse & Deal";
    case "doom-penalty":
      return penaltiesEnabled ? "Draw Doom Forfeit" : "Draw Deep Dive Escape";
    case "doom-double":
      return penaltiesEnabled ? "Take 2 Forfeits" : "Answer 2 Deep Dive Qs";
    case "doom-bankrupt":
      return "Reset Streak & Draw Deep Dive";
    case "jackpot-double-shield":
      return "Claim +2 Golden Shields";
    case "jackpot-steal-shield":
      return hasShieldedRivals ? "Choose rival to steal Shield" : "Claim +1 House Shield & +1 Streak";
    case "jackpot-crown-streak":
      return "Claim +2 Streak & +1 Deflect";
    case "jackpot-tribute":
      return "Pocket Shield & Pick Hot Seat Rival";
    case "jackpot-shield-boost":
      return "Claim +1 Shield & +1 Deflect";
    default:
      return "Continue";
  }
}

export function WildcardCasinoStage({
  players,
  wildcardState,
  penaltiesEnabled,
  onFlipCard,
  onResolveCard,
  onAssignVictim,
  onUseShield
}: WildcardCasinoStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const { phase, slotType, card, holderId } = wildcardState;
  const holder = players.find(p => p.id === holderId) ?? players[0] ?? null;

  const isSealed = phase === "sealed";
  const isRevealed = phase === "revealed";
  const isVictimPick = phase === "victim-pick";
  const isDoomVisual = isSealed ? slotType === "doom" : card.tier === "doom";
  const isJackpotVisual = isSealed ? slotType === "jackpot" : card.tier === "jackpot";
  const shieldedRivals = players.filter(p => p.id !== holder?.id && p.shields > 0);
  const hasShieldedRivals = shieldedRivals.length > 0;

  const isHarmful =
    card.tier === "doom" ||
    card.tier === "curse" ||
    card.mechanic === "draw-two" ||
    card.mechanic === "draw-four";
  const canUseShield = Boolean(isRevealed && holder && holder.shields > 0 && isHarmful);

  if (isVictimPick) {
    const isDoomPick = card.mechanic === "doom-roulette";
    const isStealPick = card.mechanic === "jackpot-steal-shield";
    const isTributePick = card.mechanic === "jackpot-tribute";
    const isJackpotPick = isStealPick || isTributePick;
    const candidatePlayers = isStealPick
      ? shieldedRivals
      : isTributePick
        ? players.filter(p => p.id !== holder?.id)
        : players;
    const pickList = candidatePlayers.length > 0 ? candidatePlayers : players;
    return (
      <motion.article
        key={`wc-victim-${wildcardState.sequenceNumber}`}
        id="wildcard-victim-card"
        className={
          isDoomPick
            ? "card card-prompt casino-felt-stage is-doom"
            : isJackpotPick
              ? "card card-prompt casino-felt-stage is-jackpot"
              : "card card-prompt casino-felt-stage is-wild"
        }
        aria-live="polite"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
      >
        <div className="casino-felt-head">
          <span
            className={
              isDoomPick
                ? "casino-tier-chip is-doom"
                : isJackpotPick
                  ? "casino-tier-chip is-jackpot"
                  : "casino-tier-chip is-vip"
            }
          >
            {card.indexCode} · {card.title}
          </span>
          <span className="casino-holder-pill">{holder?.name ?? "Dealer"} chooses</span>
        </div>

        <h2 className="casino-felt-title">
          {isDoomPick
            ? `${holder?.name ?? "Player"}, pick who faces the Doom!`
            : isStealPick
              ? `${holder?.name ?? "Player"}, steal 1 Golden Shield from:`
              : isTributePick
                ? `${holder?.name ?? "Player"}, send a rival into Hot Seat:`
                : `${holder?.name ?? "Player"}, pick who takes the hot seat:`}
        </h2>
        <p className="casino-felt-sub">{card.ruleText}</p>

        <div className="pass-picker-grid">
          {pickList.map(friend => (
            <button
              key={friend.id}
              type="button"
              id={`btn-wc-victim-${friend.id}`}
              className="btn btn-secondary casino-victim-btn"
              onClick={() => onAssignVictim(friend.id)}
            >
              <span className="btn-label">
                {friend.id === holder?.id ? `${friend.name} (self)` : friend.name}
                {friend.shields > 0 ? ` · Shield x${friend.shields}` : ""}
                {friend.deflects > 0 ? ` · Deflect x${friend.deflects}` : ""}
              </span>
            </button>
          ))}
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      key={`wc-casino-${wildcardState.sequenceNumber}`}
      id="wildcard-casino-stage"
      className={[
        "card card-prompt casino-felt-stage",
        isDoomVisual ? "is-doom" : isJackpotVisual ? "is-jackpot" : "is-wild",
        isRevealed && card.tier === "doom" && !prefersReducedMotion ? "is-doom-impact" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-live="polite"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={prefersReducedMotion ? REDUCED_OPACITY_TRANSITION : SPRING_SNAPPY}
    >
      <div className="casino-felt-head">
        <span
          className={
            isDoomVisual
              ? "casino-tier-chip is-doom"
              : isJackpotVisual
                ? "casino-tier-chip is-jackpot"
                : "casino-tier-chip is-vip"
          }
        >
          {isSealed
            ? slotType === "doom"
              ? "Obsidian Vault · Card of Doom"
              : slotType === "jackpot"
                ? "Sapphire Vault · Royal Jackpot"
                : "High-Roller Felt · Mystery Wild"
            : TIER_LABELS[card.tier]}
        </span>
        {holder ? (
          <span className="casino-holder-pill">
            {holder.name}
            {holder.shields > 0 ? ` · Shield x${holder.shields}` : ""}
            {holder.deflects > 0 ? ` · Deflect x${holder.deflects}` : ""}
          </span>
        ) : null}
      </div>

      <div className={isSealed ? "casino-card-scene" : "casino-card-scene is-flipped"}>
        <motion.div
          className={isSealed ? "casino-card-flipper" : "casino-card-flipper is-flipped"}
          initial={false}
          animate={
            prefersReducedMotion
              ? { rotateY: isSealed ? 0 : 180 }
              : {
                  rotateY: isSealed ? 0 : 180,
                  scale: isSealed ? 1 : [1, 1.06, 1]
                }
          }
          transition={
            prefersReducedMotion
              ? REDUCED_OPACITY_TRANSITION
              : {
                  rotateY: { type: "spring", stiffness: 210, damping: 21 },
                  scale: { duration: 0.45 }
                }
          }
        >
          {/* Face-Down Card Back */}
          <div
            className={
              slotType === "doom"
                ? "casino-card-face casino-card-back is-doom"
                : slotType === "jackpot"
                  ? "casino-card-face casino-card-back is-jackpot"
                  : "casino-card-face casino-card-back is-wild"
            }
            aria-hidden={!isSealed}
          >
            <button
              type="button"
              id="btn-wildcard-card-flip"
              className="casino-card-back-btn"
              disabled={!isSealed}
              tabIndex={isSealed ? 0 : -1}
              aria-label={`Flip ${
                slotType === "doom"
                  ? "Card of Doom"
                  : slotType === "jackpot"
                    ? "Royal Sapphire Jackpot Card"
                    : "Casino Wild Card"
              } to reveal`}
              onClick={onFlipCard}
            >
              <span className="casino-corner-pip is-tl" aria-hidden="true">
                {slotType === "doom" ? "DOOM" : slotType === "jackpot" ? "VIP" : "WILD"}
              </span>
              <span className="casino-corner-pip is-br" aria-hidden="true">
                {slotType === "doom" ? "DOOM" : slotType === "jackpot" ? "VIP" : "WILD"}
              </span>

              <div className="casino-back-frame">
                <svg
                  className="casino-filigree-emblem"
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="60,8 112,60 60,112 8,60"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="currentColor"
                    fillOpacity="0.12"
                  />
                  <polygon
                    points="60,22 98,60 60,98 22,60"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  />
                  <circle cx="60" cy="60" r="16" stroke="currentColor" strokeWidth="3" />
                  <circle cx="60" cy="60" r="6" fill="currentColor" />
                </svg>
                <span className="casino-back-title">
                  {slotType === "doom"
                    ? "CARD OF DOOM"
                    : slotType === "jackpot"
                      ? "JACKPOT VAULT"
                      : "HIGH ROLLER"}
                </span>
                <span className="casino-back-sub">
                  {slotType === "doom"
                    ? "High-stakes obsidian seal"
                    : slotType === "jackpot"
                      ? "Platinum power & carry-over stash"
                      : "Tap card to peel & reveal"}
                </span>
              </div>

              <span className="casino-tap-ribbon">Tap to flip</span>
            </button>
          </div>

          {/* Revealed Luxury Foil Front */}
          <div
            className={`casino-card-face casino-card-front is-tier-${card.tier}`}
            aria-hidden={isSealed}
          >
            {isRevealed && !prefersReducedMotion ? (
              <span className="casino-foil-sheen" aria-hidden="true" />
            ) : null}

            <span className="casino-corner-index is-tl">{card.indexCode}</span>
            <span className="casino-corner-index is-br" aria-hidden="true">
              {card.indexCode}
            </span>

            <div className="casino-front-inner">
              <span className="casino-front-tier-label">{TIER_LABELS[card.tier]}</span>
              <TierCrest tier={card.tier} />
              <h2 className="casino-front-title">{card.title}</h2>
              <p className="casino-front-subtitle">{card.subtitle}</p>
              <div className="casino-front-rule-box">
                <p className="casino-front-rule-text">{card.ruleText}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {isSealed ? (
        <div className="card-actions casino-stage-actions">
          <button
            type="button"
            id="btn-wildcard-flip"
            className={
              slotType === "doom"
                ? "btn btn-primary btn-block"
                : slotType === "jackpot"
                  ? "btn btn-cobalt btn-block"
                  : "btn btn-gold btn-block"
            }
            onClick={onFlipCard}
          >
            <span className="btn-label">
              {slotType === "doom"
                ? "Break obsidian seal & flip"
                : slotType === "jackpot"
                  ? "Open Sapphire Jackpot Vault"
                  : "Flip casino card"}
            </span>
          </button>
        </div>
      ) : (
        <div className="card-actions casino-stage-actions">
          {canUseShield ? (
            <button
              type="button"
              id="btn-wildcard-shield"
              className="btn btn-gold"
              onClick={onUseShield}
            >
              <span className="btn-label">Use Golden Shield (Block!)</span>
            </button>
          ) : null}

          {card.mechanic === "doom-double" && penaltiesEnabled ? (
            <>
              <button
                type="button"
                id="btn-wildcard-resolve-penalty"
                className="btn btn-primary"
                onClick={() => onResolveCard("penalty")}
              >
                <span className="btn-label">Take 2 Forfeits</span>
              </button>
              <button
                type="button"
                id="btn-wildcard-resolve-escape"
                className="btn btn-cobalt"
                onClick={() => onResolveCard("questions")}
              >
                <span className="btn-label">Escape: 2 Deep Dive Qs</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              id="btn-wildcard-resolve"
              className={
                card.tier === "vip"
                  ? "btn btn-gold"
                  : card.tier === "doom"
                    ? "btn btn-primary"
                    : "btn btn-cobalt"
              }
              onClick={() => onResolveCard("penalty")}
            >
              <span className="btn-label">
                {getResolveLabel(card, penaltiesEnabled, hasShieldedRivals)}
              </span>
            </button>
          )}
        </div>
      )}
    </motion.article>
  );
}

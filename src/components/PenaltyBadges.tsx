import { type PenaltyItem, type PenaltyTier } from "../engine/gameEngine";

const TIER_LABEL: Record<PenaltyTier, string> = {
  mild: "Mild",
  bold: "Bold",
  doom: "Doom-Grade"
};

export function PenaltyBadges({
  penalty,
  remoteMode = false
}: {
  penalty: PenaltyItem;
  remoteMode?: boolean;
}) {
  const tier: PenaltyTier = penalty.tier ?? "mild";
  return (
    <div className="penalty-badge-row" aria-label="Forfeit tier and category">
      <span className={`penalty-tier-pill is-${tier}`}>{TIER_LABEL[tier]}</span>
      {remoteMode && penalty.remoteFriendly !== false ? (
        <span className="penalty-remote-pill">Call-ready</span>
      ) : null}
      {penalty.category ? <span className="penalty-cat-pill">{penalty.category}</span> : null}
    </div>
  );
}

import type { RoundBadge } from "../engine/gameEngine";

interface BadgeListProps {
  badges: readonly RoundBadge[];
}

export function BadgeList({ badges }: BadgeListProps) {
  if (badges.length === 0) return null;

  return (
    <div className="badge-section">
      <h3 className="section-heading">Round awards</h3>
      <ul id="round-badge-list" className="badge-list">
        {badges.map(badge => (
          <li key={badge.id} className="badge-row">
            <div className="badge-row-head">
              <span className="badge-title">{badge.title}</span>
              <span className="badge-metric">{badge.metric}</span>
            </div>
            <span className="badge-winners">{badge.winners.join(", ")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

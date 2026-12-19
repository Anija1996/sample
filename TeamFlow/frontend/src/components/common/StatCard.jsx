
const cardIcons = ["▦", "◷", "✓", "♙"];

function getCardIcon(title, fallback, index) {
  if (fallback) return fallback;

  const normalizedTitle = title?.toLowerCase() || "";

  if (normalizedTitle.includes("user") || normalizedTitle.includes("member")) {
    return "♙";
  }

  if (normalizedTitle.includes("task")) return "✓";
  if (normalizedTitle.includes("project")) return "▦";

  return cardIcons[index % cardIcons.length];
}

export default function StatCard({
  title,
  value = 0,
  description,
  icon,
  index = 0,
}) {
  const cardIcon = getCardIcon(title, icon, index);

  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-title">{title}</span>
        <span className={`stat-card-icon stat-card-icon-${index % 4}`}>
          {cardIcon}
        </span>
      </div>

      <strong className="stat-card-value">{value}</strong>

      {description && (
        <p className="stat-card-description">{description}</p>
      )}
    </article>
  );
}

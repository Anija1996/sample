const cardStyles = [
  {
    background: "#fff0e5",
    color: "#e47a3c",
    icon: "▦",
  },
  {
    background: "#e9f2ff",
    color: "#568bd5",
    icon: "◷",
  },
  {
    background: "#e8f5ed",
    color: "#4c9b70",
    icon: "✓",
  },
  {
    background: "#f1eaff",
    color: "#8b6acb",
    icon: "♙",
  },
];

function getCardIcon(title, fallback, index) {
  if (fallback) return fallback;

  const normalizedTitle = title?.toLowerCase() || "";

  if (normalizedTitle.includes("user") || normalizedTitle.includes("member")) {
    return "♙";
  }

  if (normalizedTitle.includes("task")) {
    return "✓";
  }

  if (normalizedTitle.includes("project")) {
    return "▦";
  }

  return cardStyles[index % cardStyles.length].icon;
}

export default function StatCard({
  title,
  value = 0,
  description,
  icon,
  index = 0,
}) {
  const style = cardStyles[index % cardStyles.length];
  const cardIcon = getCardIcon(title, icon, index);

  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-title">{title}</span>

        <span
          className="stat-card-icon"
          style={{
            background: style.background,
            color: style.color,
          }}
        >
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
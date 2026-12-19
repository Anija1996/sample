
export default function StatCard({
  title,
  value = 0,
  description,
  icon,
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>

      <strong className="stat-card-value">{value}</strong>

      {description && (
        <p className="stat-card-description">{description}</p>
      )}
    </article>
  );
}

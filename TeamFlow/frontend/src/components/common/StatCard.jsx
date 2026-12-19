export default function StatCard({
  title,
  value = 0,
  description,
  icon,
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-title">{title}</span>

        {icon && (
          <span className="stat-card-icon">
            {icon}
          </span>
        )}
      </div>

      <strong className="stat-card-value">
        {value}
      </strong>

      {description && (
        <p className="stat-card-description">
          {description}
        </p>
      )}

      <style>{`
        .stat-card {
          min-width: 0;
          padding: 22px;
          border: 1px solid #ece7de;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(40,35,25,.035);
          transition: transform .2s, box-shadow .2s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(40,35,25,.07);
        }

        .stat-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #77756f;
          font-size: 13px;
          font-weight: 600;
        }

        .stat-card-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: #fff2e7;
          color: #c87536;
          font-size: 19px;
        }

        .stat-card-value {
          display: block;
          margin-top: 15px;
          color: #282722;
          font-size: clamp(25px, 3vw, 32px);
          font-weight: 700;
          line-height: 1.2;
        }

        .stat-card-description {
          margin: 8px 0 0;
          color: #929089;
          font-size: 12px;
        }
      `}</style>
    </article>
  );
}
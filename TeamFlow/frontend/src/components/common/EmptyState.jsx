function EmptyState({
  title = "Nothing here yet",
  message = "",
  action,
  actionLabel = "Create",
}) {
  return (
    <div className="empty-state teamflow-empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M8 9h8M8 13h5" />
          <path d="m15 17 2 2 4-4" />
        </svg>
      </div>

      <h3>{title}</h3>

      {message && <p>{message}</p>}

      {action && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={action}
        >
          {actionLabel}
        </button>
      )}

      <style>{`
        .teamflow-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 240px;
          padding: 30px 20px;
          border: 1px dashed #ded8cd;
          border-radius: 16px;
          background: #fffdf9;
          text-align: center;
        }

        .teamflow-empty-state .empty-state-icon {
          display: grid;
          place-items: center;
          width: 66px;
          height: 66px;
          margin-bottom: 16px;
          border-radius: 19px;
          background: #fff1e4;
          color: #c77b40;
        }

        .teamflow-empty-state h3 {
          margin: 0 0 8px;
          color: #302e28;
          font-size: 17px;
        }

        .teamflow-empty-state p {
          max-width: 360px;
          margin: 0 0 18px;
          color: #89857d;
          font-size: 13px;
          line-height: 1.6;
        }
      `}</style>
    </div>
  );
}

export default EmptyState;
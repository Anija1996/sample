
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
    </div>
  );
}

export default EmptyState;

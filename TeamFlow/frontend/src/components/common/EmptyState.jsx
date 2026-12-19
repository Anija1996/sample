
function EmptyState({
  title = "Nothing here yet",
  message = "",
  action,
  actionLabel = "Create",
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">○</div>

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


function Toast({ toast, onClose }) {
  if (!toast?.message) return null;

  const type = toast.type || "success";

  return (
    <div
      className={`toast-message toast-${type}`}
      role="alert"
    >
      <span>{toast.message}</span>

      {onClose && (
        <button
          type="button"
          className="toast-close"
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          ×
        </button>
      )}
    </div>
  );
}

export default Toast;

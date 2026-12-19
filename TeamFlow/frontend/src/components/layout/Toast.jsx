
function Toast({ toast, onClose }) {
  if (!toast?.message) return null;

  const type = toast.type || "success";

  return (
    <div className={`toast toast-${type}`} role="alert">
      <div className="toast-content">
        <strong>
          {type === "error"
            ? "Error"
            : type === "info"
              ? "Information"
              : "Success"}
        </strong>
        <p>{toast.message}</p>
      </div>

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

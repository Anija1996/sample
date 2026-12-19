function Toast({ toast, onClose }) {
  if (!toast?.message) return null;

  const type = toast.type || "success";

  return (
    <div
      className={`toast toast-${type}`}
      role="alert"
      aria-live="polite"
    >
      <div className="toast-status-icon">
        {type === "error"
          ? "!"
          : type === "info"
            ? "i"
            : "✓"}
      </div>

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

      <style>{`
        .toast {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          max-width: min(420px, calc(100vw - 32px));
          padding: 15px 17px;
          border: 1px solid #e9e4db;
          border-radius: 13px;
          background: #fff;
          color: #33312b;
          box-shadow: 0 12px 35px rgba(30,25,15,.13);
        }

        .toast-status-icon {
          display: grid;
          place-items: center;
          width: 27px;
          height: 27px;
          flex: 0 0 27px;
          border-radius: 50%;
          background: #eaf4eb;
          color: #438454;
          font-weight: 800;
        }

        .toast-error .toast-status-icon {
          background: #fbeaea;
          color: #bd5151;
        }

        .toast-info .toast-status-icon {
          background: #edf2fa;
          color: #5375a5;
        }

        .toast-content {
          flex: 1;
          min-width: 0;
        }

        .toast-content strong {
          display: block;
          margin-bottom: 4px;
          font-size: 13px;
        }

        .toast-content p {
          margin: 0;
          color: #77736b;
          font-size: 12px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .toast-close {
          border: 0;
          background: transparent;
          color: #89857d;
          font-size: 21px;
          line-height: 1;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

export default Toast;
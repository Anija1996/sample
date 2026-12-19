
import Modal from "./Modal";

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm action",
  message = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  danger = true,
  children,
}) {
  const handleConfirm = () => {
    if (isLoading || !onConfirm) return;
    onConfirm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? undefined : onClose}
      title={title}
      size="small"
    >
      {message && (
        <p className="confirm-message">{message}</p>
      )}

      {children}

      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          {cancelText}
        </button>

        <button
          type="button"
          className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
          onClick={handleConfirm}
          disabled={isLoading || !onConfirm}
        >
          {isLoading ? "Please wait..." : confirmText}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;

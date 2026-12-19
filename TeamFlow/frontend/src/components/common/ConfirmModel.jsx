import { AlertTriangle, X } from 'lucide-react'
import './ConfirmModal.css'

function ConfirmModal({
  show,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  danger = false,
}) {
  if (!show) return null

  return (
    <div className="confirm-modal-overlay" onMouseDown={onCancel}>
      <div
        className="confirm-modal"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <button
          className="confirm-modal-close"
          onClick={onCancel}
          aria-label="Close"
        >
          <X size={19} />
        </button>

        <div className={`confirm-modal-icon ${danger ? 'danger' : ''}`}>
          <AlertTriangle size={25} />
        </div>

        <h3 id="confirm-modal-title">{title}</h3>
        <p>{message}</p>

        <div className="confirm-modal-actions">
          <button
            className="btn btn-light"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
import Field from "../common/Field";
import Modal from "../common/Modal";

export default function TeamForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  loading = false,
  isOpen = false,
}) {
  if (!isOpen) return null;

  const availableUsers = form?.availableUsers || [];

  return (
    <Modal
      isOpen={isOpen}
      title="Add Team Member"
      onClose={onCancel}
    >
      <form
        className="form-stack teamflow-team-form"
        onSubmit={onSubmit}
      >
        <p className="teamflow-form-description">
          Select an active Team Member to add to this project.
        </p>

        <Field
          label="Select Team Member"
          name="userId"
          type="select"
          value={form.userId || ""}
          onChange={onChange}
          required
          options={availableUsers.map((user) => ({
            value: user._id,
            label: `${user.name} (${user.email})`,
          }))}
        />

        {availableUsers.length === 0 && (
          <p className="muted-text">
            No eligible Team Members are available for this project.
          </p>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || availableUsers.length === 0}
          >
            {loading ? "Adding..." : "Add Member"}
          </button>
        </div>
      </form>

      <style>{`
        .teamflow-team-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .teamflow-form-description {
          margin: 0;
          color: #77746d;
          font-size: 13px;
          line-height: 1.6;
        }

        .teamflow-team-form .form-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 8px;
        }

        @media (max-width: 480px) {
          .teamflow-team-form .form-actions {
            flex-direction: column-reverse;
          }

          .teamflow-team-form .form-actions button {
            width: 100%;
          }
        }
      `}</style>
    </Modal>
  );
}
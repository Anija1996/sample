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

  const userOptions = availableUsers.map((user) => ({
    value: user._id || user.id,
    label: `${user.name} - ${user.designation || "Team Member"}`,
  }));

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
          placeholder="Choose a team member"
          options={userOptions}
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
    </Modal>
  );
}

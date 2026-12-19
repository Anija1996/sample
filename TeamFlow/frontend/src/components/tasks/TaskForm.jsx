import { useMemo } from "react";
import Field from "../common/Field";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
} from "../../constants";
import { getId, getName } from "../../utils/helpers";

function TaskForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  loading = false,
  projects = [],
  members = [],
  isEditing = false,
}) {
  const availableMembers = useMemo(() => {
    if (!form.projectId) return [];

    const selectedMembers = members.filter((member) => {
      const memberProjectId =
        getId(member.projectId) || member.projectId;

      return String(memberProjectId) === String(form.projectId);
    });

    const uniqueMembers = new Map();

    selectedMembers.forEach((member) => {
      const user = member.userId || member.user;
      const userId = getId(user);

      if (userId) {
        uniqueMembers.set(userId, {
          value: userId,
          label: getName(user),
        });
      }
    });

    return Array.from(uniqueMembers.values());
  }, [members, form.projectId]);

  const projectOptions = projects.map((project) => ({
    value: getId(project),
    label: project.projectName,
  }));

  return (
    <form className="form-layout teamflow-task-form" onSubmit={onSubmit}>
      <Field
        label="Project"
        name="projectId"
        type="select"
        value={form.projectId || ""}
        onChange={onChange}
        options={projectOptions}
        placeholder="Select a project"
        required
        disabled={isEditing}
      />

      <Field
        label="Task Title"
        name="title"
        value={form.title || ""}
        onChange={onChange}
        placeholder="Enter task title"
        required
      />

      <Field
        label="Description"
        name="description"
        type="textarea"
        value={form.description || ""}
        onChange={onChange}
        placeholder="Describe the task"
      />

      <Field
        label="Assign To"
        name="assignedTo"
        type="select"
        value={form.assignedTo || ""}
        onChange={onChange}
        options={availableMembers}
        placeholder={
          !form.projectId
            ? "Select a project first"
            : "Select a team member"
        }
        required={!isEditing}
        disabled={!form.projectId || availableMembers.length === 0}
      />

      {form.projectId && availableMembers.length === 0 && (
        <p className="muted-text">
          No active Team Members are assigned to this project.
          Add a Team Member before creating or assigning a task.
        </p>
      )}

      <div className="form-grid">
        <Field
          label="Priority"
          name="priority"
          type="select"
          value={form.priority || "Medium"}
          onChange={onChange}
          options={TASK_PRIORITIES}
        />

        <Field
          label="Status"
          name="status"
          type="select"
          value={form.status || "To Do"}
          onChange={onChange}
          options={TASK_STATUSES}
        />

        <Field
          label="Original Deadline"
          name="originalDeadline"
          type="date"
          value={form.originalDeadline || ""}
          onChange={onChange}
          required
          disabled={isEditing}
        />

        <Field
          label="Current Deadline"
          name="currentDeadline"
          type="date"
          value={form.currentDeadline || ""}
          onChange={onChange}
          required
        />
      </div>

      <div className="modal-actions">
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
          disabled={
            loading ||
            (!isEditing && availableMembers.length === 0)
          }
        >
          {loading
            ? "Saving..."
            : isEditing
              ? "Update Task"
              : "Create Task"}
        </button>
      </div>

      <style>{`
        .teamflow-task-form {
          width: 100%;
          min-width: 0;
        }

        .teamflow-task-form .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .teamflow-task-form .muted-text {
          padding: 12px 14px;
          border-radius: 10px;
          background: #fff5e9;
          color: #a46b37;
          font-size: 12px;
          line-height: 1.6;
        }

        .teamflow-task-form .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 10px;
        }

        @media (max-width: 560px) {
          .teamflow-task-form .form-grid {
            grid-template-columns: 1fr;
          }

          .teamflow-task-form .modal-actions {
            flex-direction: column-reverse;
          }

          .teamflow-task-form .modal-actions button {
            width: 100%;
          }
        }
      `}</style>
    </form>
  );
}

export default TaskForm;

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

  const selectedProject = projects.find(
    (project) => getId(project) === String(form.projectId)
  );

  const projectDeadline = selectedProject?.currentDeadline
    ? new Date(selectedProject.currentDeadline)
        .toISOString()
        .slice(0, 10)
    : "";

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

        {isEditing && (
          <Field
            label="Status"
            name="status"
            type="select"
            value={form.status || "Not Started"}
            onChange={onChange}
            options={TASK_STATUSES}
          />
        )}

        <Field
          label="Deadline"
          name={isEditing ? "currentDeadline" : "deadline"}
          type="date"
          value={isEditing ? form.currentDeadline || "" : projectDeadline}
          onChange={onChange}
          required={isEditing}
          disabled={!isEditing}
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
    </form>
  );
}

export default TaskForm;

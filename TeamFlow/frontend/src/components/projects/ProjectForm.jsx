
import { useEffect, useState } from "react";

import Field from "../common/Field";
import { PROJECT_STATUSES } from "../../constants";
import { getId } from "../../utils/helpers";

const initialForm = {
  projectName: "",
  description: "",
  startDate: "",
  originalDeadline: "",
  currentDeadline: "",
  status: "Not Started",
  projectManager: "",
};

function getDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString().slice(0, 10);
}

function ProjectForm({
  project,
  users = [],
  isAdmin = false,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      setForm({
        projectName: project.projectName || "",
        description: project.description || "",
        startDate: getDateValue(project.startDate),
        originalDeadline: getDateValue(
          project.originalDeadline
        ),
        currentDeadline: getDateValue(
          project.currentDeadline || project.originalDeadline
        ),
        status: project.status || "Not Started",
        projectManager: getId(project.projectManager),
      });
    } else {
      setForm(initialForm);
    }

    setError("");
  }, [project]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.projectName.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!form.startDate || !form.originalDeadline) {
      setError("Start date and original deadline are required.");
      return;
    }

    if (form.originalDeadline < form.startDate) {
      setError("Original deadline cannot be before the start date.");
      return;
    }

    if (
      form.currentDeadline &&
      form.currentDeadline < form.startDate
    ) {
      setError("Current deadline cannot be before the start date.");
      return;
    }

    if (
      form.currentDeadline &&
      form.currentDeadline < form.originalDeadline
    ) {
      setError(
        "Current deadline cannot be before the original deadline."
      );
      return;
    }

    if (isAdmin && !form.projectManager) {
      setError("Please select a Project Manager.");
      return;
    }

    try {
      const payload = {
        projectName: form.projectName.trim(),
        description: form.description.trim(),
        startDate: form.startDate,
        currentDeadline:
          form.currentDeadline || form.originalDeadline,
        status: form.status,
      };

      if (!project) {
        payload.originalDeadline = form.originalDeadline;
      }

      if (isAdmin) {
        payload.projectManager = form.projectManager;
      }

      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Unable to save the project.");
    }
  };

  const managerOptions = users.map((user) => ({
    value: getId(user),
    label: `${user.name || "Project Manager"} (${user.email})`,
  }));

  return (
    <form className="form-layout" onSubmit={handleSubmit}>
      <Field
        label="Project Name"
        name="projectName"
        value={form.projectName}
        onChange={updateField}
        placeholder="Enter project name"
        required
      />

      <Field
        label="Description"
        name="description"
        type="textarea"
        value={form.description}
        onChange={updateField}
        placeholder="Describe the project"
      />

      {isAdmin && (
        <Field
          label="Project Manager"
          name="projectManager"
          type="select"
          value={form.projectManager}
          onChange={updateField}
          options={managerOptions}
          placeholder="Select a Project Manager"
          required
        />
      )}

      <div className="form-grid">
        <Field
          label="Start Date"
          name="startDate"
          type="date"
          value={form.startDate}
          onChange={updateField}
          required
        />

        <Field
          label="Original Deadline"
          name="originalDeadline"
          type="date"
          value={form.originalDeadline}
          onChange={updateField}
          required
          disabled={Boolean(project)}
        />

        <Field
          label="Current Deadline"
          name="currentDeadline"
          type="date"
          value={form.currentDeadline}
          onChange={updateField}
        />

        <Field
          label="Status"
          name="status"
          type="select"
          value={form.status}
          onChange={updateField}
          options={PROJECT_STATUSES}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={
            isSubmitting ||
            (isAdmin && users.length === 0)
          }
        >
          {isSubmitting
            ? "Saving..."
            : project
              ? "Update Project"
              : "Create Project"}
        </button>
      </div>

      {isAdmin && users.length === 0 && (
        <p className="form-error">
          No active Project Managers are available. Create an active
          Project Manager account before creating a project.
        </p>
      )}
    </form>
  );
}

export default ProjectForm;

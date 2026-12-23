
import { useState } from "react";

function formatDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : "";
}

function ProjectForm({ onSubmit, onCancel, loading, initialData, isEditing }) {
  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || "",
    description: initialData?.description || "",
    startDate: formatDate(initialData?.startDate),
    originalDeadline: formatDate(initialData?.originalDeadline),
    currentDeadline: formatDate(
      initialData?.currentDeadline || initialData?.originalDeadline
    )
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!formData.projectName.trim()) {
      setError("Project name cannot be empty.");
      return;
    }

    if (
      !formData.startDate ||
      !formData.originalDeadline ||
      !formData.currentDeadline
    ) {
      setError("Please provide all project dates.");
      return;
    }

    if (formData.originalDeadline < formData.startDate) {
      setError("Original deadline cannot be before the start date.");
      return;
    }

    const currentDeadline = isEditing
      ? formData.currentDeadline
      : formData.originalDeadline;

    if (currentDeadline < formData.originalDeadline) {
      setError("Current deadline cannot be before the original deadline.");
      return;
    }

    onSubmit({
      ...formData,
      projectName: formData.projectName.trim(),
      description: formData.description.trim(),
      currentDeadline
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4">
      <h5>{isEditing ? "Edit Project" : "Create New Project"}</h5>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-3">
        <label className="form-label">Project Name</label>
        <input
          name="projectName"
          className="form-control"
          value={formData.projectName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          className="form-control"
          rows="3"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            name="startDate"
            className="form-control"
            value={formData.startDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Original Deadline</label>
          <input
            type="date"
            name="originalDeadline"
            className="form-control"
            value={formData.originalDeadline}
            onChange={handleChange}
            min={formData.startDate}
            required
          />
        </div>

        {isEditing && (
          <div className="col-md-6 mb-3">
            <label className="form-label">Current Deadline</label>
            <input
              type="date"
              name="currentDeadline"
              className="form-control"
              value={formData.currentDeadline}
              onChange={handleChange}
              min={formData.originalDeadline || formData.startDate}
              required
            />
          </div>
        )}
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : isEditing ? "Save Changes" : "Create Project"}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ProjectForm;

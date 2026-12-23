
import { useEffect, useState } from "react";

function formatDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : "";
}

function getFormData(task) {
  return {
    projectId: task?.projectId?._id || task?.projectId || "",
    title: task?.title || "",
    description: task?.description || "",
    assignedTo: task?.assignedTo?._id || task?.assignedTo || "",
    priority: task?.priority || "Medium",
    originalDeadline: formatDate(task?.originalDeadline),
    currentDeadline: formatDate(
      task?.currentDeadline || task?.originalDeadline
    )
  };
}

function TaskForm({
  projects,
  members,
  initialData,
  onProjectChange,
  onSubmit,
  onCancel,
  loading
}) {
  const [formData, setFormData] = useState(getFormData(initialData));
  const [error, setError] = useState("");

  useEffect(() => {
    setFormData(getFormData(initialData));
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");

    if (name === "projectId") {
      onProjectChange(value);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    if (!formData.originalDeadline) {
      setError("Please select an original deadline.");
      return;
    }

    const currentDeadline =
      formData.currentDeadline || formData.originalDeadline;

    if (currentDeadline < formData.originalDeadline) {
      setError("Current deadline cannot be before the original deadline.");
      return;
    }

    const data = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      assignedTo: formData.assignedTo || null,
      priority: formData.priority,
      originalDeadline: formData.originalDeadline,
      currentDeadline
    };

    if (!initialData) {
      data.projectId = formData.projectId;
    }

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4">
      <h5>{initialData ? "Edit Task" : "Create New Task"}</h5>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-3">
        <label className="form-label">Project</label>
        <select
          name="projectId"
          className="form-select"
          value={formData.projectId}
          onChange={handleChange}
          disabled={Boolean(initialData)}
          required
        >
          <option value="">Select Project</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.projectName}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label">Task Title</label>
        <input
          name="title"
          className="form-control"
          value={formData.title}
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
          <label className="form-label">Assign To</label>
          <select
            name="assignedTo"
            className="form-select"
            value={formData.assignedTo}
            onChange={handleChange}
          >
            <option value="">Unassigned</option>
            {members
              .filter((member) => member.userId?.role === "Team Member")
              .map((member) => (
                <option key={member.userId._id} value={member.userId._id}>
                  {member.userId.name}
                </option>
              ))}
          </select>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Priority</label>
          <select
            name="priority"
            className="form-select"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Original Deadline</label>
          <input
            type="date"
            name="originalDeadline"
            className="form-control"
            value={formData.originalDeadline}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Current Deadline</label>
          <input
            type="date"
            name="currentDeadline"
            className="form-control"
            value={formData.currentDeadline}
            onChange={handleChange}
            min={formData.originalDeadline}
            required
          />
        </div>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : initialData ? "Save Changes" : "Create Task"}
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

export default TaskForm;

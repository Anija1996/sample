
import { Link } from "react-router-dom";

function TaskTable({ tasks, role, onEdit, onDelete, onStatusChange }) {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  if (!tasks.length) {
    return <p className="text-muted">No tasks found.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover align-middle">
        <thead>
          <tr>
            <th>Task</th>
            <th>Project</th>
            <th>Assigned To</th>
            <th>Priority</th>
            <th>Deadline</th>
            <th>Status</th>
            {role === "Project Manager" && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td>
                <Link
                  to={`/tasks/${task._id}`}
                  className="text-info text-decoration-none fw-semibold"
                >
                  {task.title}
                </Link>
                {task.description && (
                  <p className="text-muted small mb-0">{task.description}</p>
                )}
              </td>

              <td>{task.projectId?.projectName || "-"}</td>
              <td>{task.assignedTo?.name || "Unassigned"}</td>

              <td>
                <span
                  className={`badge ${
                    task.priority === "High"
                      ? "bg-danger"
                      : task.priority === "Medium"
                        ? "bg-warning text-dark"
                        : "bg-success"
                  }`}
                >
                  {task.priority}
                </span>
              </td>

              <td>{formatDate(task.currentDeadline)}</td>

              <td>
                {role === "Team Member" ? (
                  <select
                    className="form-select form-select-sm"
                    value={task.status}
                    onChange={(event) =>
                      onStatusChange(task._id, event.target.value)
                    }
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                ) : (
                  <span className="badge bg-secondary">{task.status}</span>
                )}
              </td>

              {role === "Project Manager" && (
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-info"
                      onClick={() => onEdit(task)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TaskTable;


import { Link } from "react-router-dom";

const statuses = ["To Do", "In Progress", "Completed"];

function KanbanBoard({
  tasks,
  role,
  onStatusChange,
  updatingTaskId,
  onEdit,
  onDelete
}) {
  const canUpdateStatus = role === "Team Member";
  const canManage = role === "Project Manager";

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  const getPriorityClass = (priority) => {
    if (priority === "High") return "bg-danger";
    if (priority === "Medium") return "bg-warning text-dark";
    return "bg-success";
  };

  return (
    <div className="row g-3">
      {statuses.map((status) => {
        const columnTasks = tasks.filter(
          (task) => task.status === status
        );

        return (
          <div className="col-lg-4" key={status}>
            <div className="bg-dark border border-secondary rounded-3 p-3 h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">{status}</h5>
                <span className="badge bg-secondary">
                  {columnTasks.length}
                </span>
              </div>

              {columnTasks.length === 0 ? (
                <p className="text-muted small mb-0">
                  No tasks in this column.
                </p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {columnTasks.map((task) => (
                    <div
                      className="card bg-black border-secondary text-light"
                      key={task._id}
                    >
                      <div className="card-body">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="text-info text-decoration-none fw-semibold"
                        >
                          {task.title}
                        </Link>

                        {task.description && (
                          <p className="text-muted small mt-2 mb-2">
                            {task.description}
                          </p>
                        )}

                        <p className="small text-muted mb-2">
                          Project: {task.projectId?.projectName || "-"}
                        </p>

                        <p className="small text-muted mb-2">
                          Assigned to: {task.assignedTo?.name || "Unassigned"}
                        </p>

                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span
                            className={`badge ${getPriorityClass(task.priority)}`}
                          >
                            {task.priority}
                          </span>

                          <span className="small text-muted">
                            Due: {formatDate(task.currentDeadline)}
                          </span>
                        </div>

                        {canUpdateStatus && (
                          <select
                            className="form-select form-select-sm mb-3"
                            value={task.status}
                            disabled={updatingTaskId === task._id}
                            onChange={(event) =>
                              onStatusChange(task._id, event.target.value)
                            }
                            aria-label={`Change status of ${task.title}`}
                          >
                            {statuses.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        )}

                        {canManage && (
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-info"
                              onClick={() => onEdit(task)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => onDelete(task._id)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;

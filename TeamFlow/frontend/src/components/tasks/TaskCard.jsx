
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/dateUtils";

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  canManage = false,
}) {
  if (!task) return null;

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>

      <p className="muted-text">
        {task.description || "No description provided."}
      </p>

      <div className="task-card-details">
        <div>
          <span>Project</span>
          <strong>
            {task.projectId?.projectName || "—"}
          </strong>
        </div>

        <div>
          <span>Assigned to</span>
          <strong>
            {task.assignedTo?.name || "Unassigned"}
          </strong>
        </div>

        <div>
          <span>Priority</span>
          <StatusBadge
            status={task.priority}
            type="priority"
          />
        </div>

        <div>
          <span>Deadline</span>
          <strong>
            {formatDate(task.currentDeadline)}
          </strong>
        </div>
      </div>

      {canManage && (
        <div className="card-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onEdit?.(task)}
          >
            Edit
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete?.(task)}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

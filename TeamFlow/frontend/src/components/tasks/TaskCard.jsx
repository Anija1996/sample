
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/dateUtils";

export default function TaskCard({ task, onEdit, onDelete, canManage = false }) {
  if (!task) return null;

  return (
    <div className="task-card">
      <style>{`
        .task-card {
          min-width: 0;
        }
        .task-card h3,
        .task-card p,
        .task-card strong {
          overflow-wrap: anywhere;
        }
        .task-card .task-card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }
        .task-card .task-card-details {
          min-width: 0;
        }
        .task-card .card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }
        @media (max-width: 600px) {
          .task-card {
            padding: 15px;
          }
          .task-card .task-card-details {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .task-card .card-actions button {
            flex: 1 1 110px;
          }
        }
        @media (max-width: 360px) {
          .task-card .task-card-details {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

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
          <strong>{task.projectId?.projectName || "—"}</strong>
        </div>
        <div>
          <span>Assigned to</span>
          <strong>{task.assignedTo?.name || "Unassigned"}</strong>
        </div>
        <div>
          <span>Priority</span>
          <StatusBadge status={task.priority} type="priority" />
        </div>
        <div>
          <span>Deadline</span>
          <strong>{formatDate(task.currentDeadline)}</strong>
        </div>
      </div>

      {canManage && (
        <div className="card-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onEdit?.(task)}>
            Edit
          </button>
          <button type="button" className="btn btn-danger" onClick={() => onDelete?.(task)}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

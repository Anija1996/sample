
import { useState } from "react";
import StatusBadge from "../common/StatusBadge";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import { formatDate } from "../../utils/dateUtils";
import { TASK_STATUSES } from "../../constants";
import { getId } from "../../utils/helpers";

function TaskTable({
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  onComments,
  canManage = false,
  canUpdateStatus = false,
}) {
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const confirmDelete = async () => {
    if (!taskToDelete || !onDelete) return;

    setDeleting(true);
    setError("");

    try {
      await onDelete(getId(taskToDelete));
      setTaskToDelete(null);
    } catch (err) {
      setError(err.message || "Unable to deactivate task.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <style>{`
        .task-table-responsive {
          width: 100%;
          max-width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .task-table-responsive .task-data-table {
          min-width: 950px;
        }
        .task-table-responsive td {
          vertical-align: middle;
        }
        .task-table-responsive .table-description {
          max-width: 260px;
          overflow-wrap: anywhere;
        }
        .task-table-responsive .table-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        @media (max-width: 600px) {
          .task-table-responsive .task-data-table {
            min-width: 900px;
          }
        }
      `}</style>

      {error && <p className="form-error" role="alert">{error}</p>}

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks available"
          message="Tasks created for this project will appear here."
        />
      ) : (
        <div className="table-wrapper task-table-wrapper task-table-responsive">
          <table className="data-table task-data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Assigned To</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Deadline</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map((task) => {
                const taskId = getId(task);
                const assignedUser = task.assignedTo;

                return (
                  <tr key={taskId}>
                    <td>
                      <strong>{task.title}</strong>
                      {task.description && (
                        <p className="table-description">{task.description}</p>
                      )}
                    </td>
                    <td>{task.projectId?.projectName || "—"}</td>
                    <td>{assignedUser?.name || "Unassigned"}</td>
                    <td>
                      <StatusBadge status={task.priority} type="priority" />
                    </td>
                    <td>
                      {canUpdateStatus ? (
                        <select
                          className="form-control status-select"
                          value={task.status}
                          aria-label={`Update status for ${task.title}`}
                          onChange={(event) => onStatusChange?.(taskId, event.target.value)}
                        >
                          {TASK_STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={task.status} />
                      )}
                    </td>
                    <td>{formatDate(task.currentDeadline)}</td>
                    <td>
                      <div className="table-actions">
                        {onComments && (
                          <button type="button" className="btn btn-small btn-secondary" onClick={() => onComments(task)}>
                            Comments
                          </button>
                        )}
                        {canManage && onEdit && (
                          <button type="button" className="btn btn-small btn-secondary" onClick={() => onEdit(task)}>
                            Edit
                          </button>
                        )}
                        {canManage && onDelete && (
                          <button
                            type="button"
                            className="btn btn-small btn-danger"
                            onClick={() => {
                              setError("");
                              setTaskToDelete(task);
                            }}
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => {
          if (!deleting) setTaskToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Deactivate Task"
        message={`Are you sure you want to deactivate "${taskToDelete?.title || "this task"}"?`}
        confirmText="Deactivate"
        isLoading={deleting}
      />
    </>
  );
}

export default TaskTable;

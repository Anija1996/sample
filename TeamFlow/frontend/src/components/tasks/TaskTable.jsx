
import StatusBadge from "../common/StatusBadge";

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
  return (
    <div className="table-wrapper">
      <table className="data-table">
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
                    <p className="table-description">
                      {task.description}
                    </p>
                  )}
                </td>

                <td>
                  {task.projectId?.projectName || "—"}
                </td>

                <td>
                  {assignedUser?.name || "Unassigned"}
                </td>

                <td>
                  <StatusBadge
                    status={task.priority}
                    type="priority"
                  />
                </td>

                <td>
                  {canUpdateStatus ? (
                    <select
                      className="form-control status-select"
                      value={task.status}
                      onChange={(event) =>
                        onStatusChange?.(
                          taskId,
                          event.target.value
                        )
                      }
                    >
                      {TASK_STATUSES.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge status={task.status} />
                  )}
                </td>

                <td>
                  {formatDate(task.currentDeadline)}
                </td>

                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => onComments?.(task)}
                    >
                      Comments
                    </button>

                    {canManage && (
                      <>
                        <button
                          type="button"
                          className="btn btn-small btn-secondary"
                          onClick={() => onEdit?.(task)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          onClick={() => onDelete?.(taskId)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TaskTable;

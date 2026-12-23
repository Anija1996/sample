
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getTaskById } from "../services/taskService";
import useTaskComments from "../hooks/useTaskComments";
import TaskComments from "../components/tasks/TaskComments";

function TaskDetailsPage() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getTaskById(id, token);
      setTask(result.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const commentData = useTaskComments(task?._id, token, user);

  function formatDate(date) {
    return date ? new Date(date).toLocaleDateString("en-IN") : "-";
  }

  if (loading) return <p className="p-3">Loading task details...</p>;

  if (!task) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger">
          {error || "Task not found."}
        </div>

        <Link to="/tasks" className="btn btn-secondary">
          Back to Tasks
        </Link>
      </div>
    );
  }

  const details = [
    ["Project", task.projectId?.projectName || "-"],
    ["Assigned To", task.assignedTo?.name || "Unassigned"],
    ["Priority", task.priority || "-"],
    ["Original Deadline", formatDate(task.originalDeadline)],
    ["Current Deadline", formatDate(task.currentDeadline)]
  ];

  return (
    <div className="container-fluid py-3">
      <Link to="/tasks" className="btn btn-outline-secondary mb-3">
        Back to Tasks
      </Link>

      <div className="card p-4">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h3>{task.title}</h3>
          <span className="badge bg-secondary">{task.status}</span>
        </div>

        <p className="text-muted mt-2">
          {task.description || "No description provided."}
        </p>

        <hr />

        <div className="row">
          {details.map(([label, value]) => (
            <div className="col-md-6 mb-3" key={label}>
              <strong>{label}</strong>
              <p className="text-muted mb-0">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <TaskComments
        {...commentData}
        onAdd={commentData.handleAddComment}
        onEdit={commentData.handleEditComment}
        onDelete={commentData.handleDeleteComment}
      />
    </div>
  );
}

export default TaskDetailsPage;

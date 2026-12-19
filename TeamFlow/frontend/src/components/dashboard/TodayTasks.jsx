
import { formatDate } from "../../utils/dateUtils";

function getProjectId(task) {
  return String(task.projectId?._id || task.projectId || "");
}

function isDueToday(task) {
  if (!task.currentDeadline) return false;

  const deadline = new Date(task.currentDeadline);
  const today = new Date();

  return (
    deadline.getFullYear() === today.getFullYear() &&
    deadline.getMonth() === today.getMonth() &&
    deadline.getDate() === today.getDate()
  );
}

function TodayTasks({ tasks = [], projects = [] }) {
  const todayTasks = tasks.filter(
    (task) =>
      isDueToday(task) &&
      task.status !== "Completed"
  );

  function getProjectName(task) {
    const project = projects.find(
      (item) => String(item._id) === getProjectId(task)
    );

    return project?.projectName || "Project";
  }

  return (
    <section className="dashboard-section today-tasks">
      <div className="section-heading">
        <h2>Today's Tasks</h2>
        <span className="task-count">{todayTasks.length} due</span>
      </div>

      {todayTasks.length === 0 ? (
        <div className="today-empty">
          <span className="today-empty-icon">✓</span>
          <h3>You're all caught up!</h3>
          <p>No unfinished tasks are due today.</p>
        </div>
      ) : (
        <div className="today-task-list">
          {todayTasks.slice(0, 5).map((task) => (
            <div className="today-task-item" key={task._id}>
              <div className="today-task-indicator" />

              <div className="today-task-details">
                <strong>{task.title}</strong>
                <span>{getProjectName(task)}</span>
              </div>

              <div
                className={`today-task-status ${
                  task.status === "In Progress"
                    ? "in-progress"
                    : "to-do"
                }`}
              >
                {task.status}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default TodayTasks;

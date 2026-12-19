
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

              <div className={`today-task-status ${task.status === "In Progress" ? "in-progress" : "to-do"}`}>
                {task.status}
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .today-tasks {
          min-width: 0;
        }

        .task-count {
          color: #c8793e;
          background: #fff0e3;
          border-radius: 20px;
          padding: 6px 11px;
          font-size: 11px;
          font-weight: 700;
        }

        .today-task-list {
          display: grid;
        }

        .today-task-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid #f0ece5;
          min-width: 0;
        }

        .today-task-item:last-child {
          border-bottom: 0;
        }

        .today-task-indicator {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #e88b45;
          flex-shrink: 0;
        }

        .today-task-details {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
          flex: 1;
        }

        .today-task-details strong {
          color: #343129;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .today-task-details span {
          color: #969188;
          font-size: 11px;
        }

        .today-task-status {
          flex-shrink: 0;
          border-radius: 20px;
          padding: 5px 9px;
          font-size: 10px;
          font-weight: 600;
        }

        .today-task-status.to-do {
          background: #f2eee8;
          color: #777168;
        }

        .today-task-status.in-progress {
          background: #eaf1f8;
          color: #6484a5;
        }

        .today-empty {
          text-align: center;
          padding: 25px 12px;
        }

        .today-empty-icon {
          display: inline-grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #edf5ec;
          color: #659568;
          font-size: 19px;
          margin-bottom: 9px;
        }

        .today-empty h3 {
          color: #343129;
          font-size: 14px;
          margin: 0 0 5px;
        }

        .today-empty p {
          color: #969188;
          font-size: 12px;
          margin: 0;
        }
      `}</style>
    </section>
  );
}

export default TodayTasks;

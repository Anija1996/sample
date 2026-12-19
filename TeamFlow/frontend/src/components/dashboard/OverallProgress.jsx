
function OverallProgress({ tasks = [] }) {
  const total = tasks.length;

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const percentage = total
    ? Math.round((completed / total) * 100)
    : 0;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "To Do"
  ).length;

  const circumference = 439.82;
  const strokeOffset =
    circumference - (percentage / 100) * circumference;

  return (
    <section className="dashboard-section overall-progress">
      <div className="section-heading">
        <h2>Overall Progress</h2>
      </div>

      <div className="progress-content">
        <div className="progress-circle">
          <svg
            className="progress-ring"
            viewBox="0 0 160 160"
            role="img"
            aria-label={`${percentage}% completed`}
          >
            <circle
              className="progress-ring-track"
              cx="80"
              cy="80"
              r="70"
            />
            <circle
              className="progress-ring-value"
              cx="80"
              cy="80"
              r="70"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          <div className="progress-circle-inner">
            <strong>{percentage}%</strong>
            <span>Completed</span>
          </div>
        </div>

        <div className="progress-legend">
          <div>
            <span className="legend-dot completed-dot" />
            <span>Completed</span>
            <strong>{completed}</strong>
          </div>

          <div>
            <span className="legend-dot progress-dot" />
            <span>In Progress</span>
            <strong>{inProgress}</strong>
          </div>

          <div>
            <span className="legend-dot pending-dot" />
            <span>To Do</span>
            <strong>{pending}</strong>
          </div>
        </div>
      </div>

      {total === 0 && (
        <p className="progress-empty">
          Progress will appear when tasks are created.
        </p>
      )}
    </section>
  );
}

export default OverallProgress;

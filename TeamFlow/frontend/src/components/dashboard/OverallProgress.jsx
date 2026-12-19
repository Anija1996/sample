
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

  return (
    <section className="dashboard-section overall-progress">
      <div className="section-heading">
        <h2>Overall Progress</h2>
      </div>

      <div className="progress-content">
        <div
          className="progress-circle"
          style={{
            background: `conic-gradient(#e88b45 ${percentage * 3.6}deg, #eee9e1 0deg)`,
          }}
        >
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

      <style>{`
        .overall-progress {
          min-width: 0;
        }

        .progress-content {
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 20px;
          padding: 18px 8px;
          flex-wrap: wrap;
        }

        .progress-circle {
          width: 156px;
          height: 156px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .progress-circle-inner {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .progress-circle-inner strong {
          color: #292720;
          font-size: 29px;
        }

        .progress-circle-inner span {
          color: #8b887f;
          font-size: 11px;
        }

        .progress-legend {
          display: grid;
          gap: 17px;
          min-width: 130px;
          flex: 1;
        }

        .progress-legend > div {
          display: grid;
          grid-template-columns: 10px 1fr auto;
          align-items: center;
          gap: 8px;
          color: #77736b;
          font-size: 12px;
        }

        .progress-legend strong {
          color: #292720;
          font-size: 13px;
        }

        .legend-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }

        .completed-dot {
          background: #e88b45;
        }

        .progress-dot {
          background: #7d9cbd;
        }

        .pending-dot {
          background: #d9d3c9;
        }

        .progress-empty {
          color: #99948b;
          font-size: 12px;
          text-align: center;
          margin: 0 0 8px;
        }

        @media (max-width: 500px) {
          .progress-content {
            justify-content: center;
          }
        }
      `}</style>
    </section>
  );
}

export default OverallProgress;

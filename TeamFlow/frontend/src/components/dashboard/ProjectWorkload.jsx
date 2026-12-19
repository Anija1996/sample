
function getProjectId(task) {
  return String(task.projectId?._id || task.projectId || "");
}

function ProjectWorkload({ projects = [], tasks = [] }) {
  const workload = projects.slice(0, 5).map((project) => {
    const projectTasks = tasks.filter(
      (task) => getProjectId(task) === String(project._id)
    );

    const completed = projectTasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const percentage = projectTasks.length
      ? Math.round((completed / projectTasks.length) * 100)
      : 0;

    return {
      ...project,
      taskCount: projectTasks.length,
      percentage,
    };
  });

  return (
    <section className="dashboard-section project-workload">
      <div className="section-heading">
        <h2>Project Workload</h2>
      </div>

      {workload.length === 0 ? (
        <div className="workload-empty">
          <span>▤</span>
          <p>Project workload will appear here when projects are created.</p>
        </div>
      ) : (
        <div className="workload-list">
          {workload.map((project) => (
            <div className="workload-item" key={project._id}>
              <div className="workload-item-heading">
                <strong>{project.projectName}</strong>
                <span>{project.taskCount} tasks</span>
              </div>

              <div className="workload-track">
                <div
                  className="workload-fill"
                  style={{ width: `${project.percentage}%` }}
                />
              </div>

              <div className="workload-footer">
                <span>{project.status}</span>
                <strong>{project.percentage}%</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .project-workload {
          min-width: 0;
        }

        .workload-list {
          display: grid;
          gap: 20px;
          padding: 8px 0;
        }

        .workload-item-heading,
        .workload-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .workload-item-heading strong {
          color: #343129;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .workload-item-heading span,
        .workload-footer {
          color: #969188;
          font-size: 11px;
        }

        .workload-track {
          height: 8px;
          margin: 10px 0 7px;
          border-radius: 20px;
          overflow: hidden;
          background: #eee9e1;
        }

        .workload-fill {
          height: 100%;
          border-radius: 20px;
          background: #e88b45;
          transition: width .3s ease;
        }

        .workload-footer strong {
          color: #c8793e;
        }

        .workload-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          min-height: 150px;
          padding: 20px;
        }

        .workload-empty span {
          color: #c8793e;
          font-size: 27px;
        }

        .workload-empty p {
          max-width: 230px;
          color: #969188;
          font-size: 12px;
          line-height: 1.6;
        }
      `}</style>
    </section>
  );
}

export default ProjectWorkload;

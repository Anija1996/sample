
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

    const inProgress = projectTasks.filter(
      (task) => task.status === "In Progress"
    ).length;

    const pending = projectTasks.filter(
      (task) =>
        task.status === "Not Started" ||
        task.status === "To Do"
    ).length;

    const percentage = projectTasks.length
      ? Math.round((completed / projectTasks.length) * 100)
      : 0;

    return {
      ...project,
      taskCount: projectTasks.length,
      completed,
      inProgress,
      pending,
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
                <progress
                  className="workload-fill"
                  value={project.percentage}
                  max="100"
                  aria-label={`${project.projectName} completion`}
                />
              </div>

              <div className="workload-footer">
                <span>{project.percentage}% completed</span>
                <strong>{project.status}</strong>
              </div>

              <div className="workload-task-breakdown">
                <div className="workload-task-stat">
                  <span className="workload-status-dot completed-dot" />
                  <span>Completed</span>
                  <strong>{project.completed}</strong>
                </div>

                <div className="workload-task-stat">
                  <span className="workload-status-dot progress-dot" />
                  <span>In Progress</span>
                  <strong>{project.inProgress}</strong>
                </div>

                <div className="workload-task-stat">
                  <span className="workload-status-dot pending-dot" />
                  <span>Pending</span>
                  <strong>{project.pending}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ProjectWorkload;

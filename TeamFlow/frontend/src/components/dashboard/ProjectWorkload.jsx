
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
                <progress
                  className="workload-fill"
                  value={project.percentage}
                  max="100"
                  aria-label={`${project.projectName} completion`}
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
    </section>
  );
}

export default ProjectWorkload;

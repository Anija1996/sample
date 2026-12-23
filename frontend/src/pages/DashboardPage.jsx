
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useDashboardData from "../hooks/useDashboardData";
import { getProjects } from "../services/projectService";
import { getTasks } from "../services/taskService";

function DashboardPage() {
  const { user, token } = useAuth();
  const { dashboard, loading, error } = useDashboardData(token);

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [extraLoading, setExtraLoading] = useState(true);
  const [extraError, setExtraError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardLists() {
      try {
        const [projectResult, taskResult] = await Promise.all([
          getProjects(token),
          getTasks(token)
        ]);

        if (active) {
          setProjects(projectResult.data || []);
          setTasks(taskResult.data || []);
        }
      } catch (err) {
        if (active) setExtraError(err.message);
      } finally {
        if (active) setExtraLoading(false);
      }
    }

    if (token) {
      loadDashboardLists();
    }

    return () => {
      active = false;
    };
  }, [token]);

  if (loading || extraLoading) {
    return <p className="p-4">Loading dashboard...</p>;
  }

  if (error || extraError) {
    return (
      <div className="alert alert-danger m-3">
        {error || extraError}
      </div>
    );
  }

  const cards = {
    Admin: [
      {
        label: "Total Projects",
        value: dashboard.totalProjects ?? 0,
        icon: "▦"
      },
      {
        label: "Total Tasks",
        value: dashboard.totalTasks ?? 0,
        icon: "✓"
      },
      {
        label: "Pending Tasks",
        value: dashboard.taskStatus?.todo ?? 0,
        icon: "◷"
      },
      {
        label: "Completed Tasks",
        value: dashboard.taskStatus?.completed ?? 0,
        icon: "✓"
      }
    ],

    "Project Manager": [
      {
        label: "Total Projects",
        value: dashboard.totalProjects ?? 0,
        icon: "▦"
      },
      {
        label: "Total Tasks",
        value: dashboard.totalTasks ?? 0,
        icon: "✓"
      },
      {
        label: "Pending Tasks",
        value: dashboard.taskStatus?.todo ?? 0,
        icon: "◷"
      },
      {
        label: "Completed Tasks",
        value: dashboard.taskStatus?.completed ?? 0,
        icon: "✓"
      }
    ],

    "Team Member": [
      {
        label: "Total Projects",
        value: dashboard.totalProjects ?? 0,
        icon: "▦"
      },
      {
        label: "Total Tasks",
        value: dashboard.totalAssignedTasks ?? 0,
        icon: "✓"
      },
      {
        label: "Pending Tasks",
        value: dashboard.taskStatus?.todo ?? 0,
        icon: "◷"
      },
      {
        label: "Completed Tasks",
        value: dashboard.taskStatus?.completed ?? 0,
        icon: "✓"
      }
    ]
  };

  const stats = cards[user?.role] || [];

  const workload = projects.map((project) => {
    const projectTasks = tasks.filter((task) => {
      const projectId = task.projectId?._id || task.projectId;

      return String(projectId) === String(project._id);
    });

    const completedTasks = projectTasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const inProgressTasks = projectTasks.filter(
      (task) => task.status === "In Progress"
    ).length;

    const pendingTasks = projectTasks.filter(
      (task) => task.status === "To Do"
    ).length;

    const totalTasks = projectTasks.length;

    return {
      id: project._id,
      name: project.projectName,
      status: project.status,
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      progress: totalTasks
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0
    };
  });

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h2>Overview</h2>
      </div>

      <div className="row g-3 dashboard-stats">
        {stats.map((card) => (
          <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
            <div className="dashboard-stat-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="dashboard-muted">{card.label}</span>
                <span className="dashboard-stat-icon">{card.icon}</span>
              </div>
              <h2>{card.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 dashboard-section">
        <div className="col-12 col-lg-7">
          <section className="dashboard-panel h-100">
            <div className="dashboard-panel-heading">
              <h5>Project Summary</h5>
              <Link to="/projects">View all</Link>
            </div>

            {projects.length === 0 ? (
              <div className="dashboard-empty dashboard-project-empty">
                <div className="dashboard-empty-icon">▤</div>
                <h6>No projects yet</h6>
                <p>Projects assigned to you will appear here.</p>
              </div>
            ) : (
              <div className="dashboard-project-list">
                {projects.slice(0, 4).map((project) => (
                  <Link
                    to={`/projects/${project._id}`}
                    className="dashboard-project-item"
                    key={project._id}
                  >
                    <div>
                      <strong>{project.projectName}</strong>
                      <span>{project.status}</span>
                    </div>
                    <span className="dashboard-project-arrow">›</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="dashboard-panel dashboard-bottom-panel h-100">
            <h5>Project Workload</h5>

            {workload.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-workload-icon">▤</div>
                <p>
                  Project workload will appear here when projects are created.
                </p>
              </div>
            ) : (
              <div className="dashboard-workload-list">
                {workload.slice(0, 5).map((item) => (
                  <div className="dashboard-workload-item" key={item.id}>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <strong>{item.name}</strong>
                        <div className="dashboard-muted">
                          {item.totalTasks} Tasks
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mb-3">
                      <small className="dashboard-muted">
                        {item.progress}% Completed
                      </small>
                      <small className="dashboard-muted">
                        {item.status}
                      </small>
                    </div>

                    <div className="row g-2">
                      <div className="col-4">
                        <small className="dashboard-muted d-block">
                          <span className="legend-dot completed-dot" />
                          Completed
                        </small>
                        <strong>{item.completedTasks}</strong>
                      </div>

                      <div className="col-4">
                        <small className="dashboard-muted d-block">
                          <span className="legend-dot progress-dot" />
                          In Progress
                        </small>
                        <strong>{item.inProgressTasks}</strong>
                      </div>

                      <div className="col-4">
                        <small className="dashboard-muted d-block">
                          <span className="legend-dot todo-dot" />
                          Pending
                        </small>
                        <strong>{item.pendingTasks}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;

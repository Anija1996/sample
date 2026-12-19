
import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { formatDate } from "../../utils/dateUtils";
import { getId } from "../../utils/helpers";

function RecentProjects({ projects = [] }) {
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <h2>Recent Projects</h2>
        <Link to="/projects">View all</Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          message="Projects assigned to you will appear here."
        />
      ) : (
        <div className="recent-project-list">
          {projects.map((project) => (
            <Link
              to={`/projects/${getId(project)}`}
              className="recent-project-item"
              key={getId(project)}
            >
              <div>
                <h3>{project.projectName}</h3>
                <p>
                  Deadline: {formatDate(project.currentDeadline)}
                </p>
              </div>

              <StatusBadge status={project.status} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentProjects;


import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { formatDate } from "../../utils/dateUtils";
import { getId } from "../../utils/helpers";

function RecentProjects({ projects = [] }) {
  return (
    <section className="dashboard-section recent-projects-section">
      <style>{`
        .recent-projects-section {
          min-width: 0;
        }
        .recent-projects-section .recent-project-item {
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .recent-projects-section .recent-project-item > div {
          min-width: 0;
        }
        .recent-projects-section .recent-project-item h3,
        .recent-projects-section .recent-project-item p {
          overflow-wrap: anywhere;
        }
        @media (max-width: 600px) {
          .recent-projects-section .recent-project-item {
            align-items: flex-start;
            flex-direction: column;
            gap: 9px;
            padding: 13px;
          }
        }
      `}</style>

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
                <p>Deadline: {formatDate(project.currentDeadline)}</p>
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

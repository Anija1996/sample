
import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { formatDate } from "../../utils/dateUtils";
import { getId } from "../../utils/helpers";

function RecentProjects({ projects = [] }) {
  return (
    <section className="dashboard-section recent-projects-section">
      <div className="section-heading">
        <h2>Project Summary</h2>
        <Link to="/projects">View all</Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          message="Projects assigned to you will appear here."
        />
      ) : (
        <div className="project-table-wrap">
          <table className="project-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Deadline</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {projects.map((project) => (
                <tr key={getId(project)}>
                  <td>
                    <Link
                      to={`/projects/${getId(project)}`}
                      className="project-name"
                    >
                      {project.projectName}
                    </Link>
                  </td>

                  <td className="project-deadline">
                    {formatDate(project.currentDeadline)}
                  </td>

                  <td>
                    <StatusBadge status={project.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RecentProjects;

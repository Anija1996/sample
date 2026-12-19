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

        .recent-projects-section .project-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .recent-projects-section .project-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .recent-projects-section .project-table th {
          padding: 12px 10px;
          color: #969187;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .5px;
          border-bottom: 1px solid #eee9e0;
          white-space: nowrap;
        }

        .recent-projects-section .project-table td {
          padding: 15px 10px;
          color: #5f5a50;
          font-size: 11px;
          border-bottom: 1px solid #f0ece5;
          vertical-align: middle;
        }

        .recent-projects-section .project-table tr:last-child td {
          border-bottom: 0;
        }

        .recent-projects-section .project-name {
          color: #343129;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
        }

        .recent-projects-section .project-name:hover {
          color: #df7138;
        }

        .recent-projects-section .project-deadline {
          white-space: nowrap;
        }

        @media (max-width: 520px) {
          .recent-projects-section .project-table {
            min-width: 390px;
          }
        }
      `}</style>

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
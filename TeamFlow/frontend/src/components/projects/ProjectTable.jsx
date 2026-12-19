
import { formatDate } from "../../utils/dateUtils";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

function ProjectTable({ projects = [], onEdit, onDelete, canManage = false }) {
  if (!projects.length) {
    return (
      <EmptyState
        title="No projects found"
        message="Projects will appear here when they are available."
      />
    );
  }

  return (
    <div className="table-responsive project-table-responsive">
      <style>{`
        .project-table-responsive {
          width: 100%;
          max-width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .project-table-responsive .data-table {
          min-width: 680px;
        }
        .project-table-responsive td {
          vertical-align: middle;
        }
        .project-table-responsive .table-primary-text,
        .project-table-responsive .table-description {
          overflow-wrap: anywhere;
        }
        .project-table-responsive .table-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        @media (max-width: 600px) {
          .project-table-responsive .data-table {
            min-width: 650px;
          }
        }
      `}</style>

      <table className="data-table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Project Manager</th>
            <th>Status</th>
            <th>Deadline</th>
            {canManage && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {projects.map((project) => (
            <tr key={project._id}>
              <td>
                <div className="table-primary-text">{project.projectName}</div>
                <div className="table-description">
                  {project.description || "No description"}
                </div>
              </td>
              <td>{project.projectManager?.name || "Not assigned"}</td>
              <td><StatusBadge status={project.status} /></td>
              <td>
                {formatDate(project.currentDeadline || project.originalDeadline)}
              </td>
              {canManage && (
                <td>
                  <div className="table-actions">
                    <button type="button" className="btn btn-small btn-secondary" onClick={() => onEdit?.(project)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-small btn-danger" onClick={() => onDelete?.(project)}>
                      Deactivate
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProjectTable;

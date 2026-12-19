
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/dateUtils";
import StatusBadge from "../common/StatusBadge";

function ProjectCard({ project, onEdit, onDelete }) {
  const deadline = project.currentDeadline || project.originalDeadline;

  const isOverdue =
    deadline &&
    new Date(deadline).setHours(0, 0, 0, 0) <
      new Date().setHours(0, 0, 0, 0) &&
    project.status !== "Completed";

  return (
    <article className="project-card project-card-modern">
      <style>{`
        .project-card-modern {
          min-width: 0;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .project-card-modern h3,
        .project-card-modern p,
        .project-card-modern strong {
          overflow-wrap: anywhere;
        }
        .project-card-modern .project-card-actions {
          margin-top: auto;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .project-card-modern .project-card-actions > a {
          flex: 1 1 120px;
          text-align: center;
          justify-content: center;
        }
        .project-card-modern .table-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        @media (max-width: 600px) {
          .project-card-modern {
            padding: 16px;
          }
          .project-card-modern .project-card-top {
            gap: 10px;
            flex-wrap: wrap;
          }
          .project-card-modern .project-card-deadline {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .project-card-modern .project-card-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .project-card-modern .project-card-actions > a {
            width: 100%;
          }
          .project-card-modern .table-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .project-card-modern .table-actions button {
            width: 100%;
          }
        }
        @media (max-width: 360px) {
          .project-card-modern .project-card-deadline {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="project-card-top">
        <div className="project-card-symbol">▣</div>
        <StatusBadge status={project.status} />
      </div>

      <h3>{project.projectName}</h3>

      <p className="project-card-description">
        {project.description || "No description available."}
      </p>

      <div className="project-card-manager">
        <div className="project-manager-avatar">
          {(project.projectManager?.name || "P").charAt(0).toUpperCase()}
        </div>
        <div>
          <span>Project Manager</span>
          <strong>{project.projectManager?.name || "Not specified"}</strong>
        </div>
      </div>

      <div className="project-card-deadline">
        <div>
          <span>Start date</span>
          <strong>{formatDate(project.startDate)}</strong>
        </div>
        <div>
          <span>Deadline</span>
          <strong className={isOverdue ? "overdue-text" : ""}>
            {formatDate(deadline)}
          </strong>
        </div>
      </div>

      {isOverdue && (
        <span className="project-overdue-label">Overdue</span>
      )}

      <div className="project-card-actions">
        <Link to={`/projects/${project._id}`} className="btn btn-primary btn-small">
          View Project
        </Link>

        <div className="table-actions">
          {onEdit && (
            <button type="button" className="btn btn-secondary btn-small" onClick={() => onEdit(project)}>
              Edit
            </button>
          )}
          {onDelete && (
            <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(project)}>
              Deactivate
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;

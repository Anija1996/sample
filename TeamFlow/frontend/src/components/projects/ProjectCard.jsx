
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/dateUtils";
import StatusBadge from "../common/StatusBadge";

function ProjectCard({ project, onEdit, onDelete }) {
  return (
    <article className="project-card">
      <div className="project-card-footer">
        <StatusBadge status={project.status} />
        <span className="muted-text">
          {formatDate(
            project.currentDeadline || project.originalDeadline
          )}
        </span>
      </div>

      <h3>{project.projectName}</h3>

      <p>{project.description || "No description available."}</p>

      <div className="project-card-details">
        <p>
          Project Manager:{" "}
          {project.projectManager?.name || "Not specified"}
        </p>
        <p>Start: {formatDate(project.startDate)}</p>
      </div>

      <div className="project-card-footer">
        <Link
          to={`/projects/${project._id}`}
          className="btn btn-secondary btn-small"
        >
          View Details
        </Link>

        <div className="table-actions">
          {onEdit && (
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onEdit(project)}
            >
              Edit
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              className="btn btn-danger btn-small"
              onClick={() => onDelete(project)}
            >
              Deactivate
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;

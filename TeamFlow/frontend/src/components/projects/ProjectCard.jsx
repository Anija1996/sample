
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/dateUtils";
import StatusBadge from "../common/StatusBadge";

function ProjectCard({
  project,
  onEdit,
  onDelete,
  onActivate,
}) {
  const isActive = project.isActive !== false;

  const deadline =
    project.currentDeadline || project.originalDeadline;

  const isOverdue =
    isActive &&
    deadline &&
    new Date(deadline).setHours(0, 0, 0, 0) <
      new Date().setHours(0, 0, 0, 0) &&
    project.status !== "Completed";

  return (
    <article
      className={`project-card project-card-modern ${
        !isActive ? "deactivated-task-card" : ""
      }`}
    >
      <div className="project-card-top">
        <div className="project-card-symbol">▣</div>

        <div className="project-card-status-group">
          <StatusBadge status={project.status} />

          {!isActive && (
            <span
              className="project-deactivated-badge"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "5px 10px",
                borderRadius: "20px",
                backgroundColor: "#eee4d8",
                color: "#79532f",
                border: "1px solid #d8c4aa",
                fontSize: "11px",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Deactivated
            </span>
          )}
        </div>
      </div>

      <h3>{project.projectName}</h3>

      <p className="project-card-description">
        {project.description || "No description available."}
      </p>

      <div className="project-card-manager">
        <div className="project-manager-avatar">
          {(project.projectManager?.name || "P")
            .charAt(0)
            .toUpperCase()}
        </div>

        <div>
          <span>Project Manager</span>
          <strong>
            {project.projectManager?.name || "Not specified"}
          </strong>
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
        <span className="project-overdue-label">
          Overdue
        </span>
      )}

      <div className="project-card-actions">
        <Link
          to={`/projects/${project._id}`}
          className="btn btn-primary btn-small"
        >
          View Project
        </Link>

        <div className="table-actions">
          {isActive && onEdit && (
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => onEdit(project)}
            >
              Edit
            </button>
          )}

          {isActive && onDelete && (
            <button
              type="button"
              className="btn btn-danger btn-small"
              onClick={() => onDelete(project)}
            >
              Deactivate
            </button>
          )}

          {!isActive && onActivate && (
            <button
              type="button"
              className="btn btn-primary btn-small"
              onClick={() => onActivate(project)}
            >
              Activate
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;

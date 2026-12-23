
import { Link } from "react-router-dom";

function ProjectCard({ project }) {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  return (
    <Link
      to={`/projects/${project._id}`}
      className="text-decoration-none text-reset"
    >
      <div className="card h-100 p-3">
        <div className="d-flex justify-content-between">
          <h5>{project.projectName}</h5>
          <span className="badge bg-secondary">{project.status}</span>
        </div>

        <p className="text-muted mt-2">
          {project.description || "No description provided."}
        </p>

        <div className="mt-auto">
          <p className="mb-1">
            <strong>Project Manager:</strong>{" "}
            {project.projectManager?.name || "-"}
          </p>
          <p className="mb-1">
            <strong>Start Date:</strong> {formatDate(project.startDate)}
          </p>
          <p className="mb-0">
            <strong>Deadline:</strong> {formatDate(project.currentDeadline)}
          </p>
          <p className="text-info small mt-3 mb-0">
            View project details →
          </p>
        </div>
      </div>
    </Link>
  );
}

export default ProjectCard;

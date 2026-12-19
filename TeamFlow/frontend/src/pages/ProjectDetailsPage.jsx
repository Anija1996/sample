
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../components/common/Loading";
import StatusBadge from "../components/common/StatusBadge";
import ProjectMembers from "../components/projects/ProjectMembers";
import TaskTable from "../components/tasks/TaskTable";
import { formatDate } from "../utils/dateUtils";

function ProjectDetailsPage({
  projects = [],
  members = [],
  tasks = [],
  loadProjectDetails,
  onRemoveMember,
  canManage = false,
}) {
  const { projectId } = useParams();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError("");
      setDetails(null);

      try {
        if (!loadProjectDetails) {
          throw new Error("Project details service is unavailable.");
        }

        const result = await loadProjectDetails(projectId);

        if (active) {
          setDetails(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load project details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [projectId, loadProjectDetails]);

  if (loading) {
    return <Loading message="Loading project details..." />;
  }

  if (error) {
    return (
      <div className="page-container">
        <p className="form-error">{error}</p>
        <Link to="/projects">Back to Projects</Link>
      </div>
    );
  }

  const project = details?.project;

  if (!project) {
    return (
      <div className="page-container">
        <h1>Project not found</h1>
        <Link to="/projects">Back to Projects</Link>
      </div>
    );
  }

  const projectMembers =
    details.members ||
    members.filter((member) => {
      const memberProjectId =
        member.projectId?._id || member.projectId;

      return String(memberProjectId) === String(projectId);
    });

  const projectTasks =
    details.tasks ||
    tasks.filter((task) => {
      const taskProjectId =
        task.projectId?._id || task.projectId;

      return String(taskProjectId) === String(projectId);
    });

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <Link to="/projects">← Back to Projects</Link>

          <h1>{project.projectName}</h1>

          <p>
            {project.description ||
              "No project description provided."}
          </p>
        </div>

        <StatusBadge status={project.status} />
      </div>

      <div className="project-information-grid">
        <div className="information-card">
          <span>Start Date</span>
          <strong>{formatDate(project.startDate)}</strong>
        </div>

        <div className="information-card">
          <span>Original Deadline</span>
          <strong>{formatDate(project.originalDeadline)}</strong>
        </div>

        <div className="information-card">
          <span>Current Deadline</span>
          <strong>{formatDate(project.currentDeadline)}</strong>
        </div>
      </div>

      <section className="content-section">
        <div className="section-heading">
          <h2>Project Team</h2>
        </div>

        <ProjectMembers
          members={projectMembers}
          onRemove={canManage ? onRemoveMember : undefined}
          canManage={canManage}
        />
      </section>

      <section className="content-section">
        <div className="section-heading">
          <h2>Project Tasks</h2>
        </div>

        <TaskTable
          tasks={projectTasks}
          canManage={false}
          canUpdateStatus={false}
        />
      </section>
    </div>
  );
}

export default ProjectDetailsPage;

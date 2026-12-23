
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getProjectById,
  updateProject,
  deleteProject
} from "../services/projectService";
import {
  getProjectMembers,
  getAvailableProjectMembers,
  addProjectMember,
  removeProjectMember
} from "../services/memberService";
import ProjectMembers from "../components/Projects/ProjectMembers";
import ProjectForm from "../components/Projects/ProjectForm";

function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [availableMembers, setAvailableMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teamLoading, setTeamLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const isTeamMember = user?.role === "Team Member";
  const isManager = user?.role === "Project Manager";

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getProjectById(id, token);
      setProject(result.data);

      if (!isTeamMember) {
        const memberResult = await getProjectMembers(id, token);
        setMembers(memberResult.data || []);
      }

      if (isManager) {
        const availableResult = await getAvailableProjectMembers(id, token);
        setAvailableMembers(availableResult.data || []);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [id, token, isTeamMember, isManager]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  const refreshTeam = useCallback(async () => {
    const memberResult = await getProjectMembers(id, token);
    const availableResult = await getAvailableProjectMembers(id, token);

    setMembers(memberResult.data || []);
    setAvailableMembers(availableResult.data || []);
  }, [id, token]);

  const handleAddMember = useCallback(async (userId) => {
    setTeamLoading(true);
    setError("");

    try {
      await addProjectMember(id, userId, token);
      await refreshTeam();
    } catch (error) {
      setError(error.message);
    } finally {
      setTeamLoading(false);
    }
  }, [id, token, refreshTeam]);

  const handleRemoveMember = useCallback(async (userId) => {
    if (!userId) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this team member?"
    );

    if (!confirmed) return;

    setTeamLoading(true);
    setError("");

    try {
      await removeProjectMember(id, userId, token);
      await refreshTeam();
    } catch (error) {
      setError(error.message);
    } finally {
      setTeamLoading(false);
    }
  }, [id, token, refreshTeam]);

  const handleUpdate = async (data) => {
    setSaving(true);
    setError("");

    try {
      await updateProject(id, data, token);
      const result = await getProjectById(id, token);
      setProject(result.data);
      setEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project? Its tasks and team assignments will also be deleted."
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      await deleteProject(id, token);
      navigate("/projects", { replace: true });
    } catch (error) {
      setError(error.message);
      setSaving(false);
    }
  };

  if (loading) return <p className="p-3">Loading project details...</p>;

  if (!project) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger">
          {error || "Project not found."}
        </div>
        <Link to="/projects" className="btn btn-secondary">
          Back to Projects
        </Link>
      </div>
    );
  }

  const details = [
    ["Project Manager", project.projectManager?.name || "-"],
    ["Start Date", formatDate(project.startDate)],
    ["Original Deadline", formatDate(project.originalDeadline)],
    ["Current Deadline", formatDate(project.currentDeadline)]
  ];

  return (
    <div className="container-fluid py-3">
      <Link to="/projects" className="btn btn-outline-secondary mb-3">
        Back to Projects
      </Link>

      {error && <div className="alert alert-danger">{error}</div>}

      {editing ? (
        <ProjectForm
          initialData={project}
          isEditing
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          loading={saving}
        />
      ) : (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <h3>{project.projectName}</h3>
            <span className="badge bg-secondary align-self-start">
              {project.status}
            </span>
          </div>

          <p className="text-muted mt-2">
            {project.description || "No description provided."}
          </p>

          <hr />

          <div className="row">
            {details.map(([label, value]) => (
              <div className="col-md-6 mb-3" key={label}>
                <strong>{label}</strong>
                <p className="text-muted mb-0">{value}</p>
              </div>
            ))}
          </div>

          {isManager && (
            <div className="d-flex gap-2 mt-3">
              <button
                className="btn btn-primary"
                onClick={() => setEditing(true)}
                disabled={saving}
              >
                Edit Project
              </button>

              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? "Please wait..." : "Delete Project"}
              </button>
            </div>
          )}
        </div>
      )}

      {!isTeamMember && !editing && (
        <div className="card p-4">
          <h5 className="mb-3">Project Team</h5>

          <ProjectMembers
            members={members}
            availableMembers={availableMembers}
            isManager={isManager}
            onAdd={handleAddMember}
            onRemove={handleRemoveMember}
            loading={teamLoading}
          />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailsPage;

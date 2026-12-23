
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getProjects, createProject } from "../services/projectService";
import ProjectCard from "../components/Projects/ProjectCard";
import ProjectForm from "../components/Projects/ProjectForm";

function ProjectsPage() {
  const { token, user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getProjects(token, search);
      setProjects(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token, search]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreate = async (data) => {
    setSaving(true);
    setError("");

    try {
      await createProject(data, token);
      setShowForm(false);
      await loadProjects();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3>Projects</h3>
          <p className="text-muted mb-0">View and manage your projects.</p>
        </div>

        {user?.role === "Project Manager" && (
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Close" : "Create Project"}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && (
        <ProjectForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          loading={saving}
        />
      )}

      <div className="input-group mb-4">
        <input
          type="search"
          className="form-control"
          placeholder="Search projects..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {search && (
          <button
            className="btn btn-outline-secondary"
            onClick={() => setSearch("")}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading projects...</p>
      ) : projects.length > 0 ? (
        <div className="row g-3">
          {projects.map((project) => (
            <div className="col-md-6 col-xl-4" key={project._id}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted">
          {search ? "No projects match your search." : "No projects found."}
        </p>
      )}
    </div>
  );
}

export default ProjectsPage;


import { useMemo, useState } from "react";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectForm from "../components/projects/ProjectForm";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { filterBySearch } from "../utils/helpers";

function ProjectsPage({
  projects = [],
  users = [],
  onCreate,
  onEdit,
  onDelete,
  canManage = false,
  isAdmin = false,
}) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeManagers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.role === "Project Manager" &&
          user.isActive !== false
      ),
    [users]
  );

  const filteredProjects = useMemo(
    () =>
      filterBySearch(projects, search, [
        "projectName",
        "description",
        "status",
      ]),
    [projects, search]
  );

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setSelectedProject(null);
    setError("");
  };

  const openCreateForm = () => {
    setSelectedProject(null);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (project) => {
    setSelectedProject(project);
    setError("");
    setShowForm(true);
  };

  const requestDelete = (project) => {
    setError("");
    setProjectToDelete(project);
  };

  const closeDeleteDialog = () => {
    if (submitting) return;

    setProjectToDelete(null);
    setError("");
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError("");

    try {
      if (selectedProject) {
        await onEdit(selectedProject._id, formData);
      } else {
        await onCreate(formData);
      }

      setShowForm(false);
      setSelectedProject(null);
    } catch (err) {
      setError(err.message || "Unable to save project.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete || !onDelete || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await onDelete(projectToDelete._id);
      setProjectToDelete(null);
    } catch (err) {
      setError(err.message || "Unable to deactivate project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-heading">
        <div>
          <h1>Projects</h1>
          <p>View and manage workspace projects.</p>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateForm}
          >
            Create Project
          </button>
        )}
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search projects..."
      />

      {error && !showForm && !projectToDelete && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects found"
          message={
            search
              ? "Try another search."
              : "Projects will appear here when they are available."
          }
          action={canManage ? openCreateForm : undefined}
          actionLabel={canManage ? "Create Project" : undefined}
        />
      ) : (
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onEdit={canManage ? openEditForm : undefined}
              onDelete={canManage ? requestDelete : undefined}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={selectedProject ? "Edit Project" : "Create Project"}
        size="large"
      >
        <ProjectForm
          project={selectedProject}
          users={activeManagers}
          isAdmin={isAdmin}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isSubmitting={submitting}
        />

        {error && showForm && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
        title="Deactivate Project"
        message={`Are you sure you want to deactivate "${
          projectToDelete?.projectName || "this project"
        }"?`}
        confirmText="Deactivate"
        isLoading={submitting}
        danger
      >
        {error && projectToDelete && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </section>
  );
}

export default ProjectsPage;

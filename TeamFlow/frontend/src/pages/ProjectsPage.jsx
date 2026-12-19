
import { useMemo, useState } from "react";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectForm from "../components/projects/ProjectForm";
import ProjectTable from "../components/projects/ProjectTable";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { filterBySearch } from "../utils/helpers";

function ProjectsPage({
  projects = [],
  members = [],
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

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError("");

    try {
      if (selectedProject) {
        await onEdit?.(selectedProject._id, formData);
      } else {
        await onCreate?.(formData);
      }

      closeForm();
    } catch (err) {
      setError(err.message || "Unable to save project.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;

    setSubmitting(true);
    setError("");

    try {
      await onDelete?.(projectToDelete._id);
      setProjectToDelete(null);
    } catch (err) {
      setError(err.message || "Unable to delete project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>View and manage workspace projects.</p>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn-primary"
            onClick={openCreateForm}
          >
            Create Project
          </button>
        )}
      </div>

      <div className="page-toolbar">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search projects..."
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects found"
          message="Try another search or create a project."
        />
      ) : (
        <>
          <div className="project-grid">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={canManage ? openEditForm : undefined}
                onDelete={
                  canManage
                    ? (item) => setProjectToDelete(item)
                    : undefined
                }
                canManage={canManage}
              />
            ))}
          </div>

          <ProjectTable
            projects={filteredProjects}
            onEdit={openEditForm}
            onDelete={setProjectToDelete}
            canManage={canManage}
          />
        </>
      )}

      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={selectedProject ? "Edit Project" : "Create Project"}
        size="large"
      >
        <ProjectForm
          project={selectedProject}
          members={members}
          users={users}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isSubmitting={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.projectName || "this project"}"?`}
        confirmText="Delete"
        isLoading={submitting}
      />
    </section>
  );
}

export default ProjectsPage;


import { useMemo, useState } from "react";

import ProjectCard from "../components/projects/ProjectCard";
import ProjectForm from "../components/projects/ProjectForm";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";

import { PROJECT_STATUSES } from "../constants";
import { getId } from "../utils/helpers";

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
  const [statusFilter, setStatusFilter] = useState("All");
  const [managerFilter, setManagerFilter] = useState("All");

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

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const projectName = project.projectName || "";
      const description = project.description || "";
      const status = project.status || "";
      const managerName = project.projectManager?.name || "";

      const matchesSearch =
        !query ||
        [
          projectName,
          description,
          status,
          managerName,
        ].some((value) =>
          String(value).toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "All" ||
        project.status === statusFilter;

      const matchesManager =
        managerFilter === "All" ||
        getId(project.projectManager) === managerFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesManager
      );
    });
  }, [
    projects,
    search,
    statusFilter,
    managerFilter,
  ]);

  const activeProjects = projects.filter(
    (project) => project.isActive !== false
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setManagerFilter("All");
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setSelectedProject(null);
    setError("");
  };

  const openCreateForm = () => {
    if (!canManage) return;

    setSelectedProject(null);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (project) => {
    if (!canManage) return;

    setSelectedProject(project);
    setError("");
    setShowForm(true);
  };

  const requestDelete = (project) => {
    if (!canManage) return;

    setError("");
    setProjectToDelete(project);
  };

  const closeDeleteDialog = () => {
    if (submitting) return;

    setProjectToDelete(null);
    setError("");
  };

  const handleSubmit = async (formData) => {
    if (!canManage) return;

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
    if (!projectToDelete || !onDelete || !canManage || submitting) {
      return;
    }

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
    <section className="page-container projects-page">
      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">
            PROJECT WORKSPACE
          </span>

          <h1>Projects</h1>

          <p>
            Organize work, follow deadlines and track project progress.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateForm}
          >
            + Create Project
          </button>
        )}
      </div>

      <div className="projects-summary-grid">
        <div className="projects-summary-card">
          <span>Total Projects</span>
          <strong>{projects.length}</strong>
          <small>Projects in your workspace</small>
        </div>

        <div className="projects-summary-card">
          <span>Active Projects</span>
          <strong>{activeProjects}</strong>
          <small>Currently active</small>
        </div>

        <div className="projects-summary-card">
          <span>Completed Projects</span>
          <strong>{completedProjects}</strong>
          <small>Successfully completed</small>
        </div>
      </div>

      <div className="projects-list-heading">
        <div>
          <h2>All Projects</h2>
          <p>Browse and manage your projects.</p>
        </div>

        <span>{filteredProjects.length} results</span>
      </div>

      <div className="projects-filters">
        <div className="projects-filter-search">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search projects..."
          />
        </div>

        <div className="projects-filter-field">
          <label htmlFor="project-status-filter">
            Status
          </label>

          <select
            id="project-status-filter"
            className="form-select"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="All">All Statuses</option>

            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="projects-filter-field">
          <label htmlFor="project-manager-filter">
            Project Manager
          </label>

          <select
            id="project-manager-filter"
            className="form-select"
            value={managerFilter}
            onChange={(event) =>
              setManagerFilter(event.target.value)
            }
          >
            <option value="All">All Managers</option>

            {activeManagers.map((manager) => (
              <option
                key={getId(manager)}
                value={getId(manager)}
              >
                {manager.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="projects-clear-filters"
          onClick={clearFilters}
          disabled={
            !search &&
            statusFilter === "All" &&
            managerFilter === "All"
          }
        >
          Clear Filters
        </button>
      </div>

      {error && !showForm && !projectToDelete && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects found"
          message={
            search ||
            statusFilter !== "All" ||
            managerFilter !== "All"
              ? "Try changing your filters or clearing them."
              : "Projects will appear here when they are available."
          }
          action={
            canManage && projects.length === 0
              ? openCreateForm
              : undefined
          }
          actionLabel={
            canManage && projects.length === 0
              ? "Create Project"
              : undefined
          }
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

import { useMemo, useState } from "react";

import TaskForm from "../components/tasks/TaskForm";
import TaskComments from "../components/tasks/TaskComments";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";

import { TASK_STATUSES, TASK_PRIORITIES } from "../constants";
import { formatDate } from "../utils/dateUtils";
import { getId } from "../utils/helpers";

const emptyForm = {
  projectId: "",
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  status: "Not Started",
  originalDeadline: "",
  currentDeadline: "",
};

function getDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString().slice(0, 10);
}

function getTaskProject(task, projects = []) {
  const populatedProject =
    task.projectId && typeof task.projectId === "object"
      ? task.projectId
      : null;

  const projectId = getId(task.projectId);

  const matchingProject = projects.find(
    (project) => String(getId(project)) === String(projectId)
  );

  return populatedProject || matchingProject || null;
}

function getProjectManagerName(task, projects = []) {
  const project = getTaskProject(task, projects);
  const manager =
    project?.projectManager ||
    project?.projectManagerId ||
    null;

  if (manager && typeof manager === "object") {
    return manager.name || manager.fullName || manager.email || "—";
  }

  return "—";
}

function getProjectName(task, projects = []) {
  const project = getTaskProject(task, projects);

  return (
    project?.projectName ||
    project?.name ||
    "Unknown project"
  );
}

function getAssignedName(task) {
  const assignedTo = task.assignedTo;

  if (assignedTo && typeof assignedTo === "object") {
    return (
      assignedTo.name ||
      assignedTo.fullName ||
      assignedTo.email ||
      "Unassigned"
    );
  }

  return "Unassigned";
}

function getTaskDeadline(task) {
  const project = getTaskProject(task);

  return (
    task.currentDeadline ||
    task.deadline ||
    project?.currentDeadline ||
    task.originalDeadline ||
    project?.originalDeadline ||
    null
  );
}

function isOverdue(task) {
  const deadline = getTaskDeadline(task);

  if (!deadline || task.status === "Completed") return false;

  const deadlineDate = new Date(deadline);

  if (Number.isNaN(deadlineDate.getTime())) return false;

  deadlineDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return deadlineDate < today;
}

function KanbanTaskCard({
  task,
  projects,
  canManage,
  canUpdateStatus,
  statusUpdating,
  onStatusChange,
  onEdit,
  onDelete,
  onActivate,
  onComments,
}) {
  const isActive = task.isActive !== false;

  const projectName = getProjectName(task, projects);
  const assignedName = getAssignedName(task);
  const projectManagerName = getProjectManagerName(
    task,
    projects
  );

  const overdue = isOverdue(task);
  const deadline = getTaskDeadline(task);

  return (
    <article
      className={`kanban-task-card ${
        !isActive ? "deactivated-task-card" : ""
      }`}
    >
      <div className="kanban-task-top">
        <span
          className={`task-priority priority-${(
            task.priority || "Medium"
          ).toLowerCase()}`}
        >
          {task.priority || "Medium"} Priority
        </span>

        {!isActive && (
          <span className="task-overdue-label">
            Deactivated
          </span>
        )}

        {isActive && overdue && (
          <span className="task-overdue-label">
            Overdue
          </span>
        )}
      </div>

      <h3>{task.title}</h3>

      <p className="kanban-task-description">
        {task.description || "No description provided."}
      </p>

      <div className="kanban-task-details">
        <div>
          <span>Project</span>
          <strong>{projectName}</strong>
        </div>

        <div>
          <span>Project Manager</span>
          <strong>{projectManagerName}</strong>
        </div>

        <div>
          <span>Assigned To</span>
          <strong>{assignedName}</strong>
        </div>

        <div>
          <span>Deadline</span>
          <strong className={overdue ? "overdue-text" : ""}>
            {deadline ? formatDate(deadline) : "Not set"}
          </strong>
        </div>
      </div>

      {isActive && canUpdateStatus && (
        <div className="kanban-status-control">
          <label htmlFor={`task-status-${getId(task)}`}>
            Change Status
          </label>

          <select
            id={`task-status-${getId(task)}`}
            className="form-select"
            value={task.status || "Not Started"}
            disabled={statusUpdating}
            onChange={(event) =>
              onStatusChange(getId(task), event.target.value)
            }
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {statusUpdating && (
            <small className="task-status-saving">
              Updating status...
            </small>
          )}
        </div>
      )}

      <div className="kanban-task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={() => onComments(task)}
        >
          View Comments
        </button>

        {canManage &&
          isActive &&
          task.status !== "Completed" && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-small"
                onClick={() => onEdit(task)}
              >
                Edit
              </button>

              <button
                type="button"
                className="btn btn-danger btn-small"
                onClick={() => onDelete(task)}
              >
                Deactivate
              </button>
            </>
          )}

        {canManage && !isActive && (
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={() => onActivate(task)}
          >
            Activate
          </button>
        )}
      </div>
    </article>
  );
}

function TasksPage({
  tasks = [],
  projects = [],
  members = [],
  onCreate,
  onEdit,
  onDelete,
  onActivate,
  canManage = false,
  canUpdateStatus = false,
  onStatusChange,
  canComment = false,
  onLoadComments,
  comments = [],
  onAddComment,
  onEditComment,
  onDeleteComment,
}) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [activeFilter, setActiveFilter] = useState("Active");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [taskToActivate, setTaskToActivate] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activating, setActivating] = useState(false);

  const [statusUpdatingTaskId, setStatusUpdatingTaskId] =
    useState(null);

  const [error, setError] = useState("");

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const projectName = getProjectName(task, projects);
      const assignedName = getAssignedName(task);
      const projectManagerName = getProjectManagerName(
        task,
        projects
      );

      const matchesActive =
        !canManage ||
        (activeFilter === "Active"
          ? task.isActive !== false
          : task.isActive === false);

      const matchesSearch =
        !query ||
        [
          task.title,
          task.description,
          projectName,
          assignedName,
          projectManagerName,
          task.status,
          task.priority,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesPriority =
        priorityFilter === "All" ||
        task.priority === priorityFilter;

      const matchesProject =
        projectFilter === "All" ||
        String(getId(task.projectId)) === projectFilter;

      return (
        matchesActive &&
        matchesSearch &&
        matchesPriority &&
        matchesProject
      );
    });
  }, [
    tasks,
    projects,
    search,
    priorityFilter,
    projectFilter,
    activeFilter,
    canManage,
  ]);

  const groupedTasks = useMemo(() => {
    const groups = TASK_STATUSES.reduce((result, status) => {
      result[status] = [];
      return result;
    }, {});

    filteredTasks.forEach((task) => {
      const status = TASK_STATUSES.includes(task.status)
        ? task.status
        : "Not Started";

      groups[status].push(task);
    });

    return groups;
  }, [filteredTasks]);

  const clearFilters = () => {
    setSearch("");
    setPriorityFilter("All");
    setProjectFilter("All");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
      ...(name === "projectId"
        ? { assignedTo: "" }
        : {}),
    }));
  };

  const openCreate = () => {
    if (!canManage) return;

    setEditingTask(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (task) => {
    if (
      !canManage ||
      task.isActive === false ||
      task.status === "Completed"
    ) {
      return;
    }

    setEditingTask(task);

    setForm({
      projectId: getId(task.projectId),
      title: task.title || "",
      description: task.description || "",
      assignedTo: getId(task.assignedTo),
      priority: task.priority || "Medium",
      status: task.status || "Not Started",
      originalDeadline: getDateValue(
        task.originalDeadline
      ),
      currentDeadline: getDateValue(
        task.currentDeadline ||
        task.projectId?.currentDeadline
      ),
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingTask(null);
    setForm(emptyForm);
    setError("");
  };

  const submitForm = async (event) => {
    event.preventDefault();

    if (!canManage) return;

    setError("");
    setSaving(true);

    try {
      const payload = { ...form };

      if (editingTask) {
        delete payload.status;
        delete payload.originalDeadline;
        delete payload.currentDeadline;
        delete payload.deadline;

        if (!form.assignedTo) {
          delete payload.assignedTo;
        }

        await onEdit(getId(editingTask), payload);
      } else {
        delete payload.status;
        delete payload.originalDeadline;
        delete payload.currentDeadline;
        delete payload.deadline;

        await onCreate({
          ...payload,
          assignedTo: form.assignedTo,
        });
      }

      setShowForm(false);
      setEditingTask(null);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    if (!canUpdateStatus || !onStatusChange) return;
    if (statusUpdatingTaskId) return;

    setError("");
    setStatusUpdatingTaskId(taskId);

    try {
      await onStatusChange(taskId, status);
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    } finally {
      setStatusUpdatingTaskId(null);
    }
  };

  const openComments = async (task) => {
    setError("");
    setSelectedTask(task);

    try {
      await onLoadComments?.(getId(task));
    } catch (err) {
      setError(err.message || "Unable to load comments.");
    }
  };

  const requestDelete = (task) => {
    if (
      !canManage ||
      task.isActive === false ||
      task.status === "Completed"
    ) {
      return;
    }

    setError("");
    setTaskToDelete(task);
  };

  const closeDeleteDialog = () => {
    if (deleting) return;

    setTaskToDelete(null);
    setError("");
  };

  const confirmDelete = async () => {
    if (
      !taskToDelete ||
      !canManage ||
      deleting ||
      taskToDelete.status === "Completed"
    ) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await onDelete?.(getId(taskToDelete));
      setTaskToDelete(null);
    } catch (err) {
      setError(err.message || "Unable to deactivate task.");
    } finally {
      setDeleting(false);
    }
  };

  const requestActivate = (task) => {
    if (!canManage || task.isActive !== false) return;

    setError("");
    setTaskToActivate(task);
  };

  const closeActivateDialog = () => {
    if (activating) return;

    setTaskToActivate(null);
    setError("");
  };

  const confirmActivate = async () => {
    if (!taskToActivate || !canManage || activating) return;

    setActivating(true);
    setError("");

    try {
      await onActivate?.(getId(taskToActivate));
      setTaskToActivate(null);
    } catch (err) {
      setError(err.message || "Unable to activate task.");
    } finally {
      setActivating(false);
    }
  };

  return (
    <div className="page-container tasks-page">
      <div className="page-heading">
        <div>
          <h1>Tasks</h1>
          <p>
            Organize work and track task progress across projects.
          </p>
        </div>

        {canManage && activeFilter === "Active" && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            + Create Task
          </button>
        )}
      </div>

      {canManage && (
        <div className="task-activation-filter">
          <button
            type="button"
            className={`task-filter-tab ${
              activeFilter === "Active" ? "active" : ""
            }`}
            onClick={() => setActiveFilter("Active")}
          >
            Active Tasks
          </button>

          <button
            type="button"
            className={`task-filter-tab ${
              activeFilter === "Deactivated" ? "active" : ""
            }`}
            onClick={() => setActiveFilter("Deactivated")}
          >
            Deactivated Tasks
          </button>
        </div>
      )}

      <div className="kanban-filters">
        <div className="kanban-search">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search tasks..."
          />
        </div>

        <div className="kanban-filter-field">
          <label htmlFor="task-priority-filter">
            Priority
          </label>

          <select
            id="task-priority-filter"
            className="form-select"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
          >
            <option value="All">All Priorities</option>

            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        <div className="kanban-filter-field">
          <label htmlFor="task-project-filter">
            Project
          </label>

          <select
            id="task-project-filter"
            className="form-select"
            value={projectFilter}
            onChange={(event) =>
              setProjectFilter(event.target.value)
            }
          >
            <option value="All">All Projects</option>

            {projects.map((project) => (
              <option
                key={getId(project)}
                value={getId(project)}
              >
                {project.projectName}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="task-clear-filters"
          onClick={clearFilters}
          disabled={
            !search &&
            priorityFilter === "All" &&
            projectFilter === "All"
          }
        >
          Clear Filters
        </button>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {filteredTasks.length === 0 ? (
        <EmptyState
          title={
            activeFilter === "Deactivated"
              ? "No deactivated tasks"
              : "No tasks found"
          }
          message={
            activeFilter === "Deactivated"
              ? "There are no deactivated tasks matching your filters."
              : "There are no tasks matching your filters."
          }
          action={
            canManage && activeFilter === "Active"
              ? openCreate
              : undefined
          }
          actionLabel={
            canManage && activeFilter === "Active"
              ? "Create Task"
              : undefined
          }
        />
      ) : (
        <div className="kanban-board">
          {TASK_STATUSES.map((status) => (
            <section
              className="kanban-column"
              key={status}
            >
              <div className="kanban-column-header">
                <div>
                  <span className="kanban-column-dot" />
                  <h2>{status}</h2>
                </div>

                <span className="kanban-task-count">
                  {groupedTasks[status]?.length || 0}
                </span>
              </div>

              <div className="kanban-column-content">
                {groupedTasks[status]?.length === 0 ? (
                  <div className="kanban-empty">
                    No tasks here
                  </div>
                ) : (
                  groupedTasks[status].map((task) => (
                    <KanbanTaskCard
                      key={getId(task)}
                      task={task}
                      projects={projects}
                      canManage={canManage}
                      canUpdateStatus={canUpdateStatus}
                      statusUpdating={
                        statusUpdatingTaskId === getId(task)
                      }
                      onStatusChange={handleStatusChange}
                      onEdit={openEdit}
                      onDelete={requestDelete}
                      onActivate={requestActivate}
                      onComments={openComments}
                    />
                  ))
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        title={editingTask ? "Edit Task" : "Create Task"}
        onClose={closeForm}
      >
        <TaskForm
          form={form}
          onChange={handleFormChange}
          onSubmit={submitForm}
          onCancel={closeForm}
          loading={saving}
          projects={projects}
          members={members}
          isEditing={Boolean(editingTask)}
        />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(selectedTask)}
        title="Task Comments"
        onClose={() => setSelectedTask(null)}
        size="large"
      >
        {selectedTask && (
          <TaskComments
            task={selectedTask}
            comments={comments}
            canComment={canComment}
            onAdd={onAddComment}
            onEdit={onEditComment}
            onDelete={onDeleteComment}
            onClose={() => setSelectedTask(null)}
          />
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Deactivate Task"
        message={`Are you sure you want to deactivate "${
          taskToDelete?.title || "this task"
        }"?`}
        confirmText="Deactivate Task"
        isLoading={deleting}
        danger
      >
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={Boolean(taskToActivate)}
        onClose={closeActivateDialog}
        onConfirm={confirmActivate}
        title="Activate Task"
        message={`Are you sure you want to activate "${
          taskToActivate?.title || "this task"
        }"?`}
        confirmText="Activate Task"
        isLoading={activating}
        danger={false}
      >
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default TasksPage;

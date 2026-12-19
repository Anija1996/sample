
import { useState } from "react";
import TaskTable from "../components/tasks/TaskTable";
import TaskForm from "../components/tasks/TaskForm";
import TaskComments from "../components/tasks/TaskComments";
import Modal from "../components/common/Modal";
import SearchBar from "../components/common/SearchBar";
import EmptyState from "../components/common/EmptyState";
import { getId } from "../utils/helpers";

const emptyForm = {
  projectId: "",
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  status: "To Do",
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

function TasksPage({
  tasks = [],
  projects = [],
  members = [],
  onCreate,
  onEdit,
  onDelete,
  onStatusChange,
  canManage = false,
  canUpdateStatus = false,
  canComment = false,
  onLoadComments,
  comments = [],
  onAddComment,
  onEditComment,
  onDeleteComment,
}) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedTask, setSelectedTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filteredTasks = tasks.filter((task) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const projectName = task.projectId?.projectName || "";
    const assignedName = task.assignedTo?.name || "";

    return [
      task.title,
      task.description,
      projectName,
      assignedName,
      task.status,
      task.priority,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
      ...(name === "projectId" ? { assignedTo: "" } : {}),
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
    if (!canManage) return;

    setEditingTask(task);

    setForm({
      projectId: getId(task.projectId),
      title: task.title || "",
      description: task.description || "",
      assignedTo: getId(task.assignedTo),
      priority: task.priority || "Medium",
      status: task.status || "To Do",
      originalDeadline: getDateValue(task.originalDeadline),
      currentDeadline: getDateValue(task.currentDeadline),
    });

    setError("");
    setShowForm(true);
  };

  const submitForm = async (event) => {
    event.preventDefault();

    if (!canManage) return;

    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
      };

      if (editingTask) {
        delete payload.originalDeadline;

        if (!form.assignedTo) {
          delete payload.assignedTo;
        }

        await onEdit(getId(editingTask), payload);
      } else {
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

  const openComments = async (task) => {
    setError("");
    setSelectedTask(task);

    try {
      await onLoadComments?.(getId(task));
    } catch (err) {
      setError(err.message || "Unable to load comments.");
    }
  };

  const handleStatusChange = async (taskId, status) => {
    if (!canUpdateStatus) return;

    setError("");

    try {
      await onStatusChange?.(taskId, status);
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Tasks</h1>
          <p>Manage and track project tasks.</p>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreate}
          >
            Create Task
          </button>
        )}
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search tasks..."
      />

      {error && <p className="form-error">{error}</p>}

      {filteredTasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          message="There are no tasks matching your search."
          action={canManage ? openCreate : undefined}
          actionLabel={canManage ? "Create Task" : undefined}
        />
      ) : (
        <TaskTable
          tasks={filteredTasks}
          onEdit={canManage ? openEdit : undefined}
          onDelete={canManage ? onDelete : undefined}
          onStatusChange={
            canUpdateStatus ? handleStatusChange : undefined
          }
          onComments={openComments}
          canManage={canManage}
          canUpdateStatus={canUpdateStatus}
        />
      )}

      <Modal
        isOpen={showForm}
        title={editingTask ? "Edit Task" : "Create Task"}
        onClose={() => !saving && setShowForm(false)}
      >
        <TaskForm
          form={form}
          onChange={handleFormChange}
          onSubmit={submitForm}
          onCancel={() => setShowForm(false)}
          loading={saving}
          projects={projects}
          members={members}
          isEditing={Boolean(editingTask)}
        />

        {error && <p className="form-error">{error}</p>}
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
      </Modal>
    </div>
  );
}

export default TasksPage;

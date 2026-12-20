
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Loading from "../components/common/Loading";
import StatusBadge from "../components/common/StatusBadge";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Modal from "../components/common/Modal";

import ProjectMembers from "../components/projects/ProjectMembers";
import TeamForm from "../components/team/TeamForm";
import TaskTable from "../components/tasks/TaskTable";
import TaskComments from "../components/tasks/TaskComments";

import { formatDate } from "../utils/dateUtils";
import { getId, getName } from "../utils/helpers";

function getMemberUserId(member) {
  const user = member.userId || member.user || member;
  return String(user?._id || user?.id || "");
}

function ProjectDetailsPage({
  projects = [],
  members = [],
  tasks = [],
  availableUsers = [],
  loadProjectDetails,
  onAddMember,
  onRemoveMember,
  canManage = false,
  canComment = false,
  onLoadComments,
  comments = [],
  onAddComment,
  onEditComment,
  onDeleteComment,
}) {
  const { projectId } = useParams();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [memberForm, setMemberForm] = useState({ userId: "" });

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [loadingComments, setLoadingComments] = useState(false);

  const refreshDetails = useCallback(async () => {
    if (!loadProjectDetails) {
      throw new Error("Project details service is unavailable.");
    }

    const result = await loadProjectDetails(projectId);
    setDetails(result);
  }, [loadProjectDetails, projectId]);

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

        if (active) setDetails(result);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load project details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [projectId, loadProjectDetails]);

  const project = details?.project;

  const projectMembers = useMemo(() => {
    if (details?.members) return details.members;

    return members.filter((member) => {
      const memberProjectId =
        member.projectId?._id || member.projectId;

      return String(memberProjectId) === String(projectId);
    });
  }, [details, members, projectId]);

  const projectTasks = useMemo(() => {
    if (Array.isArray(details?.tasks)) {
      return details.tasks;
    }

    return tasks.filter((task) => {
      const taskProjectId =
        task.projectId?._id || task.projectId;

      return String(taskProjectId) === String(projectId);
    });
  }, [details, tasks, projectId]);

  const eligibleUsers = useMemo(() => {
    const existingIds = new Set(projectMembers.map(getMemberUserId));

    return availableUsers.filter(
      (user) =>
        user.role === "Team Member" &&
        user.isActive !== false &&
        !existingIds.has(String(user._id || user.id))
    );
  }, [availableUsers, projectMembers]);

  const taskCounts = useMemo(
    () => ({
      total: projectTasks.length,
      todo: projectTasks.filter((task) => task.status === "To Do").length,
      inProgress: projectTasks.filter(
        (task) => task.status === "In Progress"
      ).length,
      completed: projectTasks.filter(
        (task) => task.status === "Completed"
      ).length,
    }),
    [projectTasks]
  );

  const handleMemberFieldChange = (event) => {
    const { name, value } = event.target;

    setMemberForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const closeAddForm = () => {
    if (submitting) return;

    setShowAddForm(false);
    setMemberForm({ userId: "" });
    setActionError("");
  };

  const handleAddMember = async (event) => {
    event.preventDefault();

    if (!memberForm.userId || !onAddMember) {
      setActionError("Please select a team member.");
      return;
    }

    setSubmitting(true);
    setActionError("");

    try {
      await onAddMember(projectId, memberForm.userId);
      await refreshDetails();

      setShowAddForm(false);
      setMemberForm({ userId: "" });
    } catch (err) {
      setActionError(err.message || "Unable to add team member.");
    } finally {
      setSubmitting(false);
    }
  };

  const requestRemoveMember = (memberId) => {
    const record = projectMembers.find(
      (item) => String(getId(item)) === String(memberId)
    );

    if (!record) return;

    const member = record.userId || record.user || record;

    setActionError("");
    setMemberToRemove({
      id: memberId,
      name: getName(member),
    });
  };

  const closeRemoveMemberDialog = () => {
    if (removingMember) return;

    setMemberToRemove(null);
    setActionError("");
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove || !onRemoveMember || removingMember) return;

    setRemovingMember(true);
    setActionError("");

    try {
      await onRemoveMember(memberToRemove.id);
      await refreshDetails();
      setMemberToRemove(null);
    } catch (err) {
      setActionError(err.message || "Unable to remove team member.");
    } finally {
      setRemovingMember(false);
    }
  };

  const openTaskComments = async (task) => {
    setSelectedTask(task);
    setLoadingComments(true);
    setActionError("");

    try {
      await onLoadComments?.(getId(task));
    } catch (err) {
      setActionError(err.message || "Unable to load task comments.");
    } finally {
      setLoadingComments(false);
    }
  };

  const closeTaskComments = () => {
    if (loadingComments) return;

    setSelectedTask(null);
    setActionError("");
  };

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

  if (!project) {
    return (
      <div className="page-container">
        <h1>Project not found</h1>
        <Link to="/projects">Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="page-container project-details-page">
      <Link to="/projects" className="back-link">
        ← Back to Projects
      </Link>

      <section className="project-details-hero">
        <div className="project-details-title">
          <span className="dashboard-eyebrow">
            PROJECT OVERVIEW
          </span>

          <div className="project-details-heading-row">
            <h1>{project.projectName}</h1>
            <StatusBadge status={project.status} />
            {project.isActive === false && (
              <span className="project-deactivated-badge">
                Deactivated
              </span>
            )}
          </div>

          <p>
            {project.description || "No project description provided."}
          </p>
        </div>

        <div className="project-details-manager">
          <span>Project Manager</span>
          <strong>
            {project.projectManager?.name || "Not specified"}
          </strong>
          <small>{project.projectManager?.email || ""}</small>
        </div>
      </section>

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

      <section className="project-task-overview">
        <div>
          <span>Total Tasks</span>
          <strong>{taskCounts.total}</strong>
        </div>

        <div>
          <span>To Do</span>
          <strong>{taskCounts.todo}</strong>
        </div>

        <div>
          <span>In Progress</span>
          <strong>{taskCounts.inProgress}</strong>
        </div>

        <div>
          <span>Completed</span>
          <strong>{taskCounts.completed}</strong>
        </div>
      </section>

      <section className="content-section project-details-section">
        <div className="section-heading">
          <div>
            <h2>Project Team</h2>
            <p>{projectMembers.length} assigned members</p>
          </div>

          {canManage && project.isActive !== false && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setActionError("");
                setShowAddForm(true);
              }}
            >
              + Add Team Member
            </button>
          )}
        </div>

        {actionError && !selectedTask && (
          <p className="form-error" role="alert">
            {actionError}
          </p>
        )}

        <ProjectMembers
          members={projectMembers}
          onRemove={
            canManage && project.isActive !== false
              ? requestRemoveMember
              : undefined
          }
          canManage={canManage && project.isActive !== false}
        />
      </section>

      <TeamForm
        form={{
          ...memberForm,
          availableUsers: eligibleUsers,
        }}
        onChange={handleMemberFieldChange}
        onSubmit={handleAddMember}
        onCancel={closeAddForm}
        loading={submitting}
        isOpen={showAddForm}
      />

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        onClose={closeRemoveMemberDialog}
        onConfirm={confirmRemoveMember}
        title="Remove Team Member"
        message={
          memberToRemove
            ? `Are you sure you want to remove ${memberToRemove.name} from this project? Unfinished tasks assigned to this member will become unassigned.`
            : ""
        }
        confirmText="Remove Member"
        isLoading={removingMember}
        danger
      />

      <section className="content-section project-details-section">
        <div className="section-heading">
          <div>
            <h2>Project Tasks</h2>
            <p>
              Tasks associated with this project, including deactivated tasks.
            </p>
          </div>
        </div>

        <TaskTable
          tasks={projectTasks}
          canManage={false}
          canUpdateStatus={false}
          onComments={openTaskComments}
        />
      </section>

      <Modal
        isOpen={Boolean(selectedTask)}
        title="Task Comments"
        onClose={closeTaskComments}
        size="large"
      >
        {selectedTask && (
          <>
            {loadingComments ? (
              <Loading message="Loading comments..." />
            ) : (
              <TaskComments
                task={selectedTask}
                comments={comments}
                canComment={canComment}
                onAdd={onAddComment}
                onEdit={onEditComment}
                onDelete={onDeleteComment}
                onClose={closeTaskComments}
              />
            )}

            {actionError && (
              <p className="form-error" role="alert">
                {actionError}
              </p>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}

export default ProjectDetailsPage;

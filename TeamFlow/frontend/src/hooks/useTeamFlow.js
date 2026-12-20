
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";

import {
  getUsers,
  createUser,
  updateUser,
  updateMyProfile,
  deactivateUser,
  activateUser,
} from "../services/userService";

import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  activateProject as activateProjectRequest,
} from "../services/projectService";

import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus as updateTaskStatusRequest,
  deleteTask,
  activateTask as activateTaskRequest,
  getTaskComments,
  addTaskComment,
  updateTaskComment,
  deleteTaskComment,
} from "../services/taskService";

import {
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
} from "../services/memberService";

import { getActivityLogs } from "../services/activityService";
import { changePassword } from "../services/authService";
import { USER_ROLES } from "../constants";

function extractList(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;

  return [];
}

function extractObject(result) {
  return result?.data?.data || result?.data || result;
}

function useTeamFlow() {
  const { token, user, updateAuthUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [taskComments, setTaskComments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.role === USER_ROLES.ADMIN;
  const isManager = user?.role === USER_ROLES.PROJECT_MANAGER;

  const loadWorkspace = useCallback(async () => {
    if (!token || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const taskRequests = isManager
        ? [
            getTasks(token, { isActive: true }),
            getTasks(token, { isActive: false }),
          ]
        : [getTasks(token)];

      const requests = [
        getProjects(token),
        Promise.all(taskRequests),
        getActivityLogs(token),
      ];

      if (isAdmin || isManager) {
        requests.push(getUsers(token));
      }

      const results = await Promise.all(requests);

      const loadedProjects = extractList(results[0]);

      const loadedTasks = isManager
        ? [
            ...extractList(results[1][0]),
            ...extractList(results[1][1]),
          ]
        : extractList(results[1]);

      const loadedActivities = extractList(results[2]);

      const loadedUsers =
        isAdmin || isManager
          ? extractList(results[3])
          : [];

      const memberResults = await Promise.all(
        loadedProjects
          .filter((project) => project.isActive !== false)
          .map(async (project) => {
            const result = await getProjectMembers(
              project._id,
              token
            );

            return extractList(result).map((member) => ({
              ...member,
              projectId: project._id,
            }));
          })
      );

      setProjects(loadedProjects);
      setTasks(loadedTasks);
      setActivities(loadedActivities);
      setUsers(loadedUsers);
      setMembers(memberResults.flat());
    } catch (err) {
      setError(err.message || "Unable to load workspace.");
    } finally {
      setLoading(false);
    }
  }, [token, user, isAdmin, isManager]);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadWorkspace();
      }
    });

    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  const loadProjectDetails = useCallback(
    async (projectId) => {
      setError("");

      try {
        const [projectResult, memberResult] = await Promise.all([
          getProjectById(projectId, token),
          getProjectMembers(projectId, token),
        ]);

        const project = extractObject(projectResult);

        const projectMembers = extractList(memberResult).map(
          (member) => ({
            ...member,
            projectId,
          })
        );

        return {
          project,
          members: projectMembers,
          tasks: Array.isArray(project?.tasks)
            ? project.tasks
            : [],
        };
      } catch (err) {
        setError(err.message || "Unable to load project details.");
        throw err;
      }
    },
    [token]
  );

  const createProjectAction = async (data) => {
    setError("");

    try {
      await createProject(data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to create project.");
      throw err;
    }
  };

  const updateProjectAction = async (id, data) => {
    setError("");

    try {
      await updateProject(id, data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to update project.");
      throw err;
    }
  };

  const deleteProjectAction = async (id) => {
    setError("");

    try {
      await deleteProject(id, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to deactivate project.");
      throw err;
    }
  };

  const activateProjectAction = async (id) => {
    setError("");

    try {
      await activateProjectRequest(id, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to activate project.");
      throw err;
    }
  };

  const createTaskAction = async (data) => {
    setError("");

    try {
      await createTask(data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to create task.");
      throw err;
    }
  };

  const updateTaskAction = async (id, data) => {
    setError("");

    try {
      await updateTask(id, data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to update task.");
      throw err;
    }
  };

  const deleteTaskAction = async (id) => {
    setError("");

    try {
      await deleteTask(id, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to deactivate task.");
      throw err;
    }
  };

  const activateTaskAction = async (id) => {
    setError("");

    try {
      await activateTaskRequest(id, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to activate task.");
      throw err;
    }
  };

  const updateTaskStatus = async (id, status) => {
    setError("");

    try {
      await updateTaskStatusRequest(id, status, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to update task status.");
      throw err;
    }
  };

  const createUserAction = async (data) => {
    setError("");

    try {
      await createUser(data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to create user.");
      throw err;
    }
  };

  const updateUserAction = async (id, data) => {
    setError("");

    try {
      await updateUser(id, data, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to update user.");
      throw err;
    }
  };

  const deactivateUserAction = async (
    id,
    newProjectManagerId
  ) => {
    setError("");

    try {
      await deactivateUser(
        id,
        token,
        newProjectManagerId
          ? { newProjectManagerId }
          : {}
      );

      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to deactivate user.");
      throw err;
    }
  };

  const activateUserAction = async (id) => {
    setError("");

    try {
      await activateUser(id, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to activate user.");
      throw err;
    }
  };

  const addMemberAction = async (projectId, userId) => {
    setError("");

    try {
      await addProjectMember({ projectId, userId }, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to add project member.");
      throw err;
    }
  };

  const removeMemberAction = async (memberId) => {
    setError("");

    try {
      await removeProjectMember(memberId, token);
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to remove project member.");
      throw err;
    }
  };

  const loadTaskComments = async (taskId) => {
    setError("");

    try {
      const result = await getTaskComments(taskId, token);
      const comments = extractList(result);

      setTaskComments(comments);

      return comments;
    } catch (err) {
      setError(err.message || "Unable to load comments.");
      throw err;
    }
  };

  const addCommentAction = async (data) => {
    setError("");

    try {
      await addTaskComment(data, token);
      await loadTaskComments(data.taskId);
    } catch (err) {
      setError(err.message || "Unable to add comment.");
      throw err;
    }
  };

  const updateCommentAction = async (
    commentId,
    data,
    taskId
  ) => {
    setError("");

    try {
      await updateTaskComment(commentId, data, token);
      await loadTaskComments(taskId);
    } catch (err) {
      setError(err.message || "Unable to update comment.");
      throw err;
    }
  };

  const deleteCommentAction = async (
    commentId,
    taskId
  ) => {
    setError("");

    try {
      await deleteTaskComment(commentId, token);
      await loadTaskComments(taskId);
    } catch (err) {
      setError(err.message || "Unable to delete comment.");
      throw err;
    }
  };

  const changePasswordAction = async (data) => {
    setError("");

    try {
      await changePassword(data, token);
    } catch (err) {
      setError(err.message || "Unable to change password.");
      throw err;
    }
  };

  const updateMyProfileAction = async (data) => {
    setError("");

    try {
      const result = await updateMyProfile(data, token);
      const updatedUser = extractObject(result);

      updateAuthUser(updatedUser);

      return updatedUser;
    } catch (err) {
      setError(err.message || "Unable to update profile.");
      throw err;
    }
  };

  return {
    users,
    projects,
    tasks,
    members,
    activities,
    taskComments,

    loading,
    error,

    isAdmin,
    isManager,

    canManageProjects: isManager,
    canManageTasks: isManager,

    loadWorkspace,
    loadProjectDetails,

    createProject: createProjectAction,
    updateProject: updateProjectAction,
    deleteProject: deleteProjectAction,
    activateProject: activateProjectAction,

    createTask: createTaskAction,
    updateTask: updateTaskAction,
    deleteTask: deleteTaskAction,
    activateTask: activateTaskAction,
    updateTaskStatus,

    createUser: createUserAction,
    updateUser: updateUserAction,
    deactivateUser: deactivateUserAction,
    activateUser: activateUserAction,

    addMember: addMemberAction,
    removeMember: removeMemberAction,
    removeProjectMember: removeMemberAction,

    loadTaskComments,

    addComment: addCommentAction,
    addCommentAction,

    updateComment: updateCommentAction,
    updateCommentAction,

    deleteComment: deleteCommentAction,
    deleteCommentAction,

    changePassword: changePasswordAction,
    changePasswordAction,

    updateMyProfile: updateMyProfileAction,
    updateMyProfileAction,
  };
}

export { useTeamFlow };
export default useTeamFlow;

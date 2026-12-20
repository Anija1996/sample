
import { apiRequest } from "./api";

export const getTasks = (token, filters = {}) => {
  const query = new URLSearchParams();

  if (filters.isActive !== undefined) {
    query.set("isActive", String(filters.isActive));
  }

  const queryString = query.toString();

  return apiRequest(
    `/api/tasks${queryString ? `?${queryString}` : ""}`,
    { token }
  );
};

export const getTaskById = (taskId, token) =>
  apiRequest(`/api/tasks/${taskId}`, { token });

export const createTask = (data, token) =>
  apiRequest("/api/tasks", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });

export const updateTask = (taskId, data, token) =>
  apiRequest(`/api/tasks/${taskId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });

export const updateTaskStatus = (taskId, status, token) =>
  apiRequest(`/api/tasks/${taskId}/status`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ status }),
  });

export const deleteTask = (taskId, token) =>
  apiRequest(`/api/tasks/${taskId}`, {
    method: "DELETE",
    token,
  });

export const activateTask = (taskId, token) =>
  apiRequest(`/api/tasks/${taskId}/activate`, {
    method: "PATCH",
    token,
  });

export const getTaskComments = (taskId, token) =>
  apiRequest(`/api/task-comments/${taskId}`, { token });

export const addTaskComment = (data, token) =>
  apiRequest("/api/task-comments", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });

export const updateTaskComment = (commentId, data, token) =>
  apiRequest(`/api/task-comments/${commentId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });

export const deleteTaskComment = (commentId, token) =>
  apiRequest(`/api/task-comments/${commentId}`, {
    method: "DELETE",
    token,
  });

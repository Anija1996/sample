
import { apiRequest } from "./api";

export function getTasks(token) {
  return apiRequest("/api/tasks", { token });
}

export function getTaskById(taskId, token) {
  return apiRequest(`/api/tasks/${taskId}`, { token });
}

export function createTask(data, token) {
  return apiRequest("/api/tasks", {
    method: "POST",
    token,
    body: JSON.stringify(data)
  });
}

export function updateTask(taskId, data, token) {
  return apiRequest(`/api/tasks/${taskId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data)
  });
}

export function deleteTask(taskId, token) {
  return apiRequest(`/api/tasks/${taskId}`, {
    method: "DELETE",
    token
  });
}

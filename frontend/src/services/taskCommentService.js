import { apiRequest } from "./api";

export function getTaskComments(taskId, token) {
  return apiRequest(`/api/tasks/${taskId}/comments`, {
    token
  });
}

export function addTaskComment(taskId, comment, token) {
  return apiRequest(`/api/tasks/${taskId}/comments`, {
    method: "POST",
    token,
    body: JSON.stringify({ comment })
  });
}

export function updateTaskComment(commentId, comment, token) {
  return apiRequest(`/api/tasks/comments/${commentId}`, {
    method: "PUT",
    token,
    body: JSON.stringify({ comment })
  });
}

export function deleteTaskComment(commentId, token) {
  return apiRequest(`/api/tasks/comments/${commentId}`, {
    method: "DELETE",
    token
  });
}
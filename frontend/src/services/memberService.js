import { apiRequest } from "./api";

export function getProjectMembers(projectId, token) {
  return apiRequest(`/api/projects/${projectId}/members`, {
    token
  });
}

export function getAvailableProjectMembers(projectId, token) {
  return apiRequest(`/api/projects/${projectId}/members/available`, {
    token
  });
}

export function addProjectMember(projectId, userId, token) {
  return apiRequest(`/api/projects/${projectId}/members`, {
    method: "POST",
    token,
    body: JSON.stringify({ userId })
  });
}

export function removeProjectMember(projectId, userId, token) {
  return apiRequest(`/api/projects/${projectId}/members/${userId}`, {
    method: "DELETE",
    token
  });
}
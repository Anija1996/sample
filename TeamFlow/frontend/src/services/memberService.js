
import { apiRequest } from "./api";

export function getProjectMembers(projectId, token) {
  return apiRequest(`/api/project-members/${projectId}`, { token });
}

export function addProjectMember(data, token) {
  return apiRequest("/api/project-members", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export function replaceProjectMember(memberId, data, token) {
  return apiRequest(`/api/project-members/${memberId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });
}

export function removeProjectMember(memberId, token) {
  return apiRequest(`/api/project-members/${memberId}`, {
    method: "DELETE",
    token,
  });
}

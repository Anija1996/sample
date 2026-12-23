import { apiRequest } from "./api";

export function getProjects(token, search = "") {
  const query = search
    ? `?search=${encodeURIComponent(search)}`
    : "";

  const path = search
    ? `/api/projects/search${query}`
    : "/api/projects";

  return apiRequest(path, {
    token
  });
}

export function createProject(data, token) {
  return apiRequest("/api/projects", {
    method: "POST",
    token,
    body: JSON.stringify(data)
  });
}

export function getProjectById(projectId, token) {
  return apiRequest(`/api/projects/${projectId}`, {
    token
  });
}

export function updateProject(projectId, data, token) {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data)
  });
}

export function deleteProject(projectId, token) {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "DELETE",
    token
  });
}
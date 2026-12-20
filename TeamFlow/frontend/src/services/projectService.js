
import { apiRequest } from "./api";

export const getProjects = (token) => {
  return apiRequest("/api/projects", { token });
};

export const getProjectById = (projectId, token) => {
  return apiRequest(`/api/projects/${projectId}`, { token });
};

export const createProject = (data, token) => {
  return apiRequest("/api/projects", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
};

export const updateProject = (projectId, data, token) => {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });
};

export const deleteProject = (projectId, token) => {
  return apiRequest(`/api/projects/${projectId}`, {
    method: "DELETE",
    token,
  });
};

export const activateProject = (projectId, token) => {
  return apiRequest(`/api/projects/${projectId}/activate`, {
    method: "PATCH",
    token,
  });
};


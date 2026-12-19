
import { apiRequest } from "./api";

export const getProjects = async (token) => {
  return apiRequest("/api/projects", {
    token,
    method: "GET",
  });
};

export const getProjectById = async (token, projectId) => {
  return apiRequest(`/api/projects/${projectId}`, {
    token,
    method: "GET",
  });
};

export const createProject = async (token, projectData) => {
  return apiRequest("/api/projects", {
    token,
    method: "POST",
    body: JSON.stringify(projectData),
  });
};

export const updateProject = async (token, projectId, projectData) => {
  return apiRequest(`/api/projects/${projectId}`, {
    token,
    method: "PUT",
    body: JSON.stringify(projectData),
  });
};

export const deleteProject = async (token, projectId) => {
  return apiRequest(`/api/projects/${projectId}`, {
    token,
    method: "DELETE",
  });
};

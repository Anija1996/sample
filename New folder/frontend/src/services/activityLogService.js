
import { apiRequest } from "./api";

export function getMyActivities(token) {
  return apiRequest("/api/activity-logs", {
    token
  });
}

export function getProjectActivities(projectId, token) {
  return apiRequest(`/api/activity-logs/projects/${projectId}`, {
    token
  });
}

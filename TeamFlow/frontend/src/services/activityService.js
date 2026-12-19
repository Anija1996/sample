
import { apiRequest } from "./api";

export function getActivityLogs(token) {
  return apiRequest("/api/activity-logs", { token });
}

export function getProjectActivityLogs(projectId, token) {
  return apiRequest(`/api/activity-logs/${projectId}`, { token });
}

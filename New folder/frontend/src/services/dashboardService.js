
import { apiRequest } from "./api";

export function getDashboardData(token) {
  return apiRequest("/api/dashboard", {
    token
  });
}

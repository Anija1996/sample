
import { apiRequest } from "./api";

export function getUsers(token) {
  return apiRequest("/api/users", { token });
}

export function getUserById(userId, token) {
  return apiRequest(`/api/users/${userId}`, { token });
}

export function createUser(data, token) {
  return apiRequest("/api/users", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export function updateUser(userId, data, token) {
  return apiRequest(`/api/users/${userId}`, {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });
}

export function updateMyProfile(data, token) {
  return apiRequest("/api/users/profile", {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });
}

export function deactivateUser(userId, token, data = {}) {
  return apiRequest(`/api/users/${userId}`, {
    method: "DELETE",
    token,
    body: JSON.stringify(data),
  });
}

export function activateUser(userId, token) {
  return apiRequest(`/api/users/${userId}/activate`, {
    method: "PATCH",
    token,
  });
}

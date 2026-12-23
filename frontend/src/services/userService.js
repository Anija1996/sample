
import { apiRequest } from "./api";

export function getUsers(token) {
  return apiRequest("/api/users", {
    token
  });
}

export function getUserById(userId, token) {
  return apiRequest(`/api/users/${userId}`, {
    token
  });
}

export function createUser(data, token) {
  return apiRequest("/api/users", {
    method: "POST",
    token,
    body: JSON.stringify(data)
  });
}

export function deactivateUser(userId, token) {
  return apiRequest(`/api/users/${userId}/deactivate`, {
    method: "PATCH",
    token
  });
}

export function activateUser(userId, token) {
  return apiRequest(`/api/users/${userId}/activate`, {
    method: "PATCH",
    token
  });
}


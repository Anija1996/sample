import { apiRequest } from "./api";

export function loginUser(data) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export function getCurrentUser(token) {
  return apiRequest("/api/auth/me", {
    token
  });
}

export function updateProfile(data, token) {
  return apiRequest("/api/auth/update-profile", {
    method: "PUT",
    token,
    body: JSON.stringify(data)
  });
}

export function changePassword(data, token) {
  return apiRequest("/api/auth/change-password", {
    method: "PUT",
    token,
    body: JSON.stringify(data)
  });
}

export function forgotPassword(email) {
  return apiRequest("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export function resetPassword(token, password) {
  return apiRequest(`/api/auth/reset-password/${token}`, {
    method: "PUT",
    body: JSON.stringify({ password })
  });
}
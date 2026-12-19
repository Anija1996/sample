
import { apiRequest } from "./api";

export function loginUser(data) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCurrentUser(token) {
  return apiRequest("/api/auth/me", { token });
}

export function changePassword(data, token) {
  return apiRequest("/api/auth/change-password", {
    method: "PUT",
    token,
    body: JSON.stringify(data),
  });
}

export function forgotPassword(email) {
  return apiRequest("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(data) {
  return apiRequest("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

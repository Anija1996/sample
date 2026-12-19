
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(
  /\/$/,
  "",
);

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Could not connect to the API at ${API_URL}. Check that the backend is running and CORS allows this frontend.`,
    );
  }

  const text = await response.text();

  let result;

  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `The API returned an unreadable response (${response.status}).`,
    );
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed (${response.status}).`,
    );
  }

  return result;
}

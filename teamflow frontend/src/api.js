const BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
export async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response;
  try { response = await fetch(`${BASE}${path}`, { ...options, headers }); }
  catch { throw new Error(`Cannot connect to ${BASE}. Start the TeamFlow backend and check CORS.`); }
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error("The server returned an unreadable response."); }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
export const unwrap = (r) => r?.data ?? r ?? [];

// All data is now fetched from the Express/PostgreSQL API.
// These empty arrays are kept so the app renders empty states
// when not yet connected (before login).
export const cities = [];
export const activities = [];
export const trips = [];
export const checklistGroups = [];
export const notes = [];

const BASE = 'http://localhost:4000/api';

function authHeaders() {
  const token = localStorage.getItem('tl_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet(path) {
  const res = await fetch(`${BASE}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function apiPost(path, body, method = 'POST') {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `API ${res.status}`);
  }
  return res.json();
}

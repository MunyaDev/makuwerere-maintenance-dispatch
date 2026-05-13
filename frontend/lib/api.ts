const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

let csrfToken = '';

export async function fetchCsrfToken(): Promise<string> {
  const res = await fetch(`${API_BASE}/csrf/`, { credentials: 'include' });
  const data = await res.json();
  csrfToken = data.csrfToken;
  return csrfToken;
}

async function apiFetch(path: string, options: RequestInit = {}) {
  if (!csrfToken && options.method && options.method !== 'GET') {
    await fetchCsrfToken();
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (csrfToken && options.method && options.method !== 'GET') {
    headers['X-CSRFToken'] = csrfToken;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw { status: res.status, ...err };
  }
  if (res.status === 204) return null;
  return res.json();
}

export const login = (username: string, password: string) =>
  apiFetch('/auth/login/', { method: 'POST', body: JSON.stringify({ username, password }) });
export const logout = () =>
  apiFetch('/auth/logout/', { method: 'POST' });
export const getMe = () => apiFetch('/auth/me/');
export const getStaffList = () => apiFetch('/staff/');
export const getRequests = () => apiFetch('/requests/');
export const getRequest = (id: number) => apiFetch(`/requests/${id}/`);
export const createRequest = (data: object) =>
  apiFetch('/requests/', { method: 'POST', body: JSON.stringify(data) });
export const updateRequest = (id: number, data: object) =>
  apiFetch(`/requests/${id}/`, { method: 'PATCH', body: JSON.stringify(data) });
export const assignRequest = (id: number, staffId: number) =>
  apiFetch(`/requests/${id}/assign/`, { method: 'PATCH', body: JSON.stringify({ assigned_to: staffId }) });
export const deleteRequest = (id: number) =>
  apiFetch(`/requests/${id}/`, { method: 'DELETE' });

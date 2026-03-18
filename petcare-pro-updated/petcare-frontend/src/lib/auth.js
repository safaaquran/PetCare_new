export function getStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(payload) {
  if (payload?.token) localStorage.setItem('token', payload.token);
  if (payload?.user) localStorage.setItem('user', JSON.stringify(payload.user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getAuthHeaders() {
  const user = getStoredUser();
  const headers = {};
  if (user?.id) headers['X-User-Id'] = String(user.id);
  if (user?.role) headers['X-User-Role'] = String(user.role);
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function isAdmin() {
  return getStoredUser()?.role === 'Admin';
}

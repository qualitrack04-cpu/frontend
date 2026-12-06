import { normalizeRole } from '../utils/role';

export const SESSION_CHANGED_EVENT = 'qualitrack:session-changed';

export function saveSession(data: { token: string; role?: string | null; fullName?: string | null }) {
  const normalizedRole = normalizeRole(data.role);
  localStorage.setItem('token', data.token);
  localStorage.setItem('role', normalizedRole);
  localStorage.setItem('fullName', data.fullName ?? '');
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('fullName');
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getProfile } from '../../features/auth/api/auth_api';
import { normalizeRole } from '../utils/role';
import { RoleContext } from './role_context_value';
import { clearSession, SESSION_CHANGED_EVENT } from './role_session';

// Jeda minimal antar-refresh saat window kembali fokus, supaya API tidak dipanggil terus-menerus.
const FOCUS_REFRESH_THROTTLE_MS = 60_000;
const ROLE_CHANGED_REDIRECT = '/login?reason=role-changed';

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState(() => normalizeRole(localStorage.getItem('role')));
  const [loading, setLoading] = useState(true);
  const lastFetchRef = useRef(0);
  const redirectingRef = useRef(false);

  const syncSession = useCallback((nextRole?: string | null) => {
    redirectingRef.current = false;
    lastFetchRef.current = 0;
    setRole(normalizeRole(nextRole ?? localStorage.getItem('role')));
    setLoading(false);
  }, []);

  const refresh = useCallback(async (force: boolean = true) => {
    if (redirectingRef.current) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setRole('');
      setLoading(false);
      return;
    }

    const now = Date.now();
    if (!force && now - lastFetchRef.current < FOCUS_REFRESH_THROTTLE_MS) return;
    lastFetchRef.current = now;

    try {
      const profile = await getProfile();
      // Ignore responses belonging to a previous session.
      if (localStorage.getItem('token') !== token) {
        return;
      }

      const sessionRole = normalizeRole(localStorage.getItem('role'));
      const serverRole = normalizeRole(profile.role);

      // Role di server berbeda dengan role saat token dibuat berarti klaim JWT sudah basi.
      // Token tidak bisa diperbarui tanpa endpoint refresh di backend, jadi sesi diakhiri
      // dan user diminta login ulang agar UI maupun hak akses API kembali konsisten.
      if (sessionRole && serverRole && serverRole !== sessionRole) {
        redirectingRef.current = true;
        clearSession();
        window.location.href = ROLE_CHANGED_REDIRECT;
        return;
      }

      if (!sessionRole && serverRole) {
        localStorage.setItem('role', serverRole);
      }
      if (profile.fullName) {
        localStorage.setItem('fullName', profile.fullName);
      }
      setRole(serverRole || sessionRole);
    } catch {
      // Error 401 sudah ditangani interceptor axios_instance.
    } finally {
      if (localStorage.getItem('token') === token) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refresh(false);
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'role' || event.key === 'token') {
        setRole(normalizeRole(localStorage.getItem('role')));
      }
    };
    const handleSessionChange = () => {
      redirectingRef.current = false;
      lastFetchRef.current = 0;
      const hasToken = !!localStorage.getItem('token');
      setRole(hasToken ? normalizeRole(localStorage.getItem('role')) : '');
      setLoading(false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SESSION_CHANGED_EVENT, handleSessionChange);

    // Initialize the session after subscriptions are installed.
    Promise.resolve().then(() => {
      if (active) void refresh(true);
    });

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SESSION_CHANGED_EVENT, handleSessionChange);
    };
  }, [refresh]);

  return (
    <RoleContext.Provider value={{ role, loading, refresh, syncSession }}>
      {children}
    </RoleContext.Provider>
  );
}
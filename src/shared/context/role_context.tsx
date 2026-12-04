import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getProfile } from '../../features/auth/api/auth_api';
import { normalizeRole } from '../utils/role';

interface RoleContextValue {
  role: string;
  loading: boolean;
  refresh: () => Promise<void>;
  syncSession: (nextRole?: string | null) => void;
}

// Jeda minimal antar-refresh saat window kembali fokus, supaya API tidak dipanggil terus-menerus.
const FOCUS_REFRESH_THROTTLE_MS = 60_000;
const ROLE_CHANGED_REDIRECT = '/login?reason=role-changed';
const SESSION_CHANGED_EVENT = 'qualitrack:session-changed';

const RoleContext = createContext<RoleContextValue | null>(null);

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

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (ctx) return ctx;

  // Fallback aman bila hook dipakai di luar provider.
  return {
    role: normalizeRole(localStorage.getItem('role')),
    loading: false,
    refresh: async () => {},
    syncSession: () => {},
  };
}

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
    refresh(true);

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

    return () => {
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
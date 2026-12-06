import { useContext } from 'react';
import { RoleContext, type RoleContextValue } from './role_context_value';
import { normalizeRole } from '../utils/role';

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

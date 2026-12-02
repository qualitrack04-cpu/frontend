import { Navigate, Outlet } from 'react-router-dom';
import { useRole } from '../context/role_context';
import { normalizeRole } from '../utils/role';

// Hanya role di `allow` yang boleh membuka route ini, selain itu dialihkan ke `redirectTo`
export default function RoleRoute({ allow, redirectTo = '/dashboard' }: { allow: string[]; redirectTo?: string }) {
  const { role, loading } = useRole();
  const normalizedRole = normalizeRole(role);

  if (loading && !normalizedRole && localStorage.getItem('token')) {
    return null;
  }

  return allow.includes(normalizedRole) ? <Outlet /> : <Navigate to={redirectTo} replace />;
}

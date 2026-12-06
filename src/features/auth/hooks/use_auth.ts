import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as loginApi } from '../api/auth_api';
import { saveSession } from '../../../shared/context/role_session';
import { useRole } from '../../../shared/context/use_role';
import { normalizeRole } from '../../../shared/utils/role';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { syncSession } = useRole();

  async function login(email: string, password: string) {
    setLoading(true);
    setError(null);
    try {
      const result = await loginApi({ email, password });

      if (!result?.token) {
        throw new Error('Login response did not contain a token.')
      }
      const normalizedRole = normalizeRole(result.role);
      if (normalizedRole === 'Auditee') {
        throw new Error('Auditee role is not permitted to sign in to the web platform.');
      }

      // Simpan ke storage dan langsung sinkronkan state RoleContext di tab yang sama
      // agar halaman dashboard/sidebar langsung merender role terbaru tanpa F5.
      saveSession({
        token: result.token,
        role: normalizedRole,
        fullName: result.fullName ?? '',
      });
      syncSession(normalizedRole);

      navigate('/dashboard', { replace: true }); 
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? err.message ?? 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return { login, loading, error };
}


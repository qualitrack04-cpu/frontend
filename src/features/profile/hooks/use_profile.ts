import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import { getProfile } from '../../auth/api/auth_api';
import type { ProfileData } from '../../auth/api/auth_api';

function formatError(err: unknown): string {
  console.error(err);
  return 'Failed to load profile data.';
}

export function useProfile() {
  const resource = useAsyncResource<ProfileData | null>(
    getProfile,
    null,
    formatError,
  );

  return {
    profile: resource.data,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import {
  getRecentChanges,
  type RecentChangeItem,
} from '../api/recent_changes_api';

function formatError(err: unknown): string {
  return (err as { message?: string })?.message
    || 'Failed to load change history';
}

export function useRecentChanges() {
  const resource = useAsyncResource<RecentChangeItem[]>(
    getRecentChanges,
    [],
    formatError,
  );

  return {
    changes: resource.data,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

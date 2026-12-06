import { useCallback } from 'react';
import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import {
  getUsersActivity,
  getUserOverview,
  type UserActivityItem,
  type UserOverviewData,
} from '../api/users_activity_api';

function activityError(err: unknown): string {
  return (err as { message?: string })?.message
    || 'Failed to load user activity';
}

function overviewError(err: unknown): string {
  return (err as { message?: string })?.message
    || 'Failed to load user summary profile';
}

export function useUsersActivity() {
  const resource = useAsyncResource<UserActivityItem[]>(
    getUsersActivity,
    [],
    activityError,
  );

  return {
    activities: resource.data,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

export function useUserOverview(userId?: string) {
  const fetcher = useCallback(
    () => getUserOverview(userId),
    [userId],
  );

  const resource = useAsyncResource<UserOverviewData | null>(
    fetcher,
    null,
    overviewError,
  );

  return {
    overview: resource.data,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

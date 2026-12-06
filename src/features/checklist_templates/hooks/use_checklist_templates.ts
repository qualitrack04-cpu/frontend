import { useCallback } from 'react';
import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import {
  getChecklistTemplates,
  getDepartments,
  getIsoStandards,
} from '../api/checklist_templates_api';
import type {
  ChecklistTemplateItem,
  DepartmentOption,
  IsoOption,
} from '../api/checklist_templates_api';

type ChecklistResources = {
  templates: ChecklistTemplateItem[];
  departments: DepartmentOption[];
  isoStandards: IsoOption[];
};

function formatError(err: unknown): string {
  const error = err as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return error?.response?.data?.message
    || error?.message
    || 'Failed to load checklist templates';
}

export function useChecklistTemplates(
  isoStandardId?: string,
  departmentId?: string,
) {
  const fetcher = useCallback(async (): Promise<ChecklistResources> => {
    const [templatesRes, deptRes, isoRes] = await Promise.all([
      getChecklistTemplates(isoStandardId, departmentId),
      getDepartments().catch(() => []),
      getIsoStandards().catch(() => []),
    ]);

    return {
      templates: Array.isArray(templatesRes) ? templatesRes : [],
      departments: Array.isArray(deptRes) ? deptRes : [],
      isoStandards: Array.isArray(isoRes) ? isoRes : [],
    };
  }, [isoStandardId, departmentId]);

  const resource = useAsyncResource<ChecklistResources>(
    fetcher,
    {
      templates: [],
      departments: [],
      isoStandards: [],
    },
    formatError,
  );

  return {
    templates: resource.data.templates,
    departments: resource.data.departments,
    isoStandards: resource.data.isoStandards,
    loading: resource.loading,
    error: resource.error,
    refetch: resource.refetch,
  };
}

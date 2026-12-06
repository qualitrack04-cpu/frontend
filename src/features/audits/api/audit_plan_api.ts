import axios_instance from '../../../shared/api/axios_instance';
import {
  getAllPages,
  parsePagedResponse,
  type PagedResponse,
  type PaginationQuery,
} from '../../../shared/api/pagination';

export type AuditPriority = 'Common' |'Priority';


export interface ScheduleResponse {
  id: string;
  clauseRef: string;
  auditorId: string | null;
  auditorName: string;
  scheduledDate: string;
  department: string;
  completedAt: string | null;
  isFinished: boolean;
}

export interface AuditPlan {
  id: string;
  title: string;
  year: number;
  standard: string;
  createdAt: string;
  description: string | null;
  priority: AuditPriority;
  totalSchedules: number;
  schedules: ScheduleResponse[];
}

interface ApiEnvelope<T> {
  message?: string;
  data: T;
}

interface ListEnvelope<T> {
  message?: string;
  total: number;
  data: T[];
}

export interface AuditPlanListParams extends PaginationQuery {
  operational?: boolean;
  filter?: 'all' | 'priority' | 'overdue';
}

export async function getAuditPlansPage(
  params: AuditPlanListParams = {},
): Promise<PagedResponse<AuditPlan>> {
  const pageNumber = params.pageNumber ?? 1;
  const pageSize = params.pageSize ?? 10;
  const response = await axios_instance.get<ListEnvelope<AuditPlan>>('/audit-plans', {
    params: {
      pageNumber,
      pageSize,
      ...(params.operational
        ? {
            operational: true,
            filter: params.filter ?? 'all',
          }
        : params.filter
          ? { filter: params.filter }
          : {}),
    },
  });
  return parsePagedResponse<AuditPlan>(response, pageNumber, pageSize);
}

export async function getAuditPlans(params: AuditPlanListParams = {}): Promise<AuditPlan[]> {
  if (params.pageNumber !== undefined || params.pageSize !== undefined) {
    const paged = await getAuditPlansPage(params);
    return paged.items;
  }

  const { items } = await getAllPages((pageNumber, pageSize) =>
    getAuditPlansPage({
      operational: params.operational,
      filter: params.filter,
      pageNumber,
      pageSize,
    }),
  );
  return items;
}

export async function getAuditPlanById(id: string): Promise<AuditPlan> {
  const response = await axios_instance.get<ApiEnvelope<AuditPlan>>(`/audit-plans/${id}`);
  return response.data.data;
}

export interface CreateSchedulePayload {
  id?: string;
  clauseRef: string;
  auditorId: string;
  scheduledDate: string; 
  department: string;
}

export interface CreateAuditPlanPayload {
  title: string;
  year: number;
  standard: string;
  priority?: AuditPriority; 
  description?: string;
  schedules?: CreateSchedulePayload[];
}

interface CreatePlanResult {
  message: string;
  data: { id: string; title: string };
}

export async function createAuditPlan(payload: CreateAuditPlanPayload): Promise<CreatePlanResult> {
  const response = await axios_instance.post<CreatePlanResult>('/audit-plans', payload);
  return response.data;
}

export interface UpdateAuditPlanPayload {
  title: string;
  year: number;
  standard: string;
  priority: AuditPriority;
  description?: string;
  schedules?: CreateSchedulePayload[];
}

export async function updateAuditPlan(id: string, payload: UpdateAuditPlanPayload): Promise<AuditPlan> {
  const response = await axios_instance.put<ApiEnvelope<AuditPlan>>(`/audit-plans/${id}`, payload);
  return response.data.data;
}

export async function deleteAuditPlan(id: string): Promise<void> {
  await axios_instance.delete(`/audit-plans/${id}`);
}
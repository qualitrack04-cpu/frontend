import api from '../../../shared/api/axios_instance';
import { getAllPages, parsePagedResponse } from '../../../shared/api/pagination';

export interface ChecklistTemplateItem {
  id: string;
  title: string;
  isoStandardId: string | null;
  isoStandardName: string;
  departmentId: string | null;
  departmentName: string;
  isSystemTemplate: boolean;
  itemCount: number;
  createdAt: string;
}

export interface DepartmentOption {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive?: boolean;
}

export interface IsoOption {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive?: boolean;
}

async function fetchAllFromEndpoint<T>(
  path: string,
  queryParams: Record<string, string | boolean | undefined> = {},
): Promise<T[]> {
  const { items } = await getAllPages<T>(async (pageNumber, pageSize) => {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(queryParams)) {
      if (val !== undefined && val !== '') {
        params.append(key, String(val));
      }
    }
    params.append('pageNumber', String(pageNumber));
    params.append('pageSize', String(pageSize));
    const response = await api.get<unknown>(`${path}?${params.toString()}`);
    return parsePagedResponse<T>(response, pageNumber, pageSize);
  });
  return items;
}

export async function getChecklistTemplates(
  isoStandardId?: string,
  departmentId?: string
): Promise<ChecklistTemplateItem[]> {
  return fetchAllFromEndpoint<ChecklistTemplateItem>('/checklists', {
    isoStandardId,
    departmentId,
  });
}

export async function getDepartments(): Promise<DepartmentOption[]> {
  return fetchAllFromEndpoint<DepartmentOption>('/departments');
}

export async function getIsoStandards(isActive?: boolean): Promise<IsoOption[]> {
  return fetchAllFromEndpoint<IsoOption>('/admin/iso-standards', { isActive });
}

export interface CreateTemplatePayload {
  title: string;
  isoStandardId?: string;
  departmentId: string;
  items?: {
    question: string;
    description?: string;
    clauseRef: string;
    orderIndex: number;
  }[];
}

export async function createChecklistTemplate(payload: CreateTemplatePayload): Promise<any> {
  const response = await api.post('/checklists', payload);
  return response.data;
}

export interface UpdateTemplatePayload {
  title: string;
  isoStandardId?: string;
  departmentId?: string;
  standard: string;
  department: string;
  items: {
    id?: string;
    question: string;
    description?: string;
    clauseRef: string;
  }[];
}

export async function updateChecklistTemplate(
  id: string,
  payload: UpdateTemplatePayload
): Promise<any> {
  const response = await api.put(`/checklists/${id}`, payload);
  return response.data;
}

export async function deleteChecklistTemplate(id: string): Promise<void> {
  await api.delete(`/checklists/${id}`);
}

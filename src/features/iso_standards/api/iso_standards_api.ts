import api from '../../../shared/api/axios_instance';
import { parsePagedResponse, type PaginationQuery } from '../../../shared/api/pagination';

export interface IsoStandard {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface GetIsoStandardsResponse {
  total: number;
  data: IsoStandard[];
  pages?: number;
  currentPage?: number;
  pageSize?: number;
}

export async function getIsoStandards(
  isActive?: boolean,
  pagination?: PaginationQuery,
): Promise<GetIsoStandardsResponse> {
  const params = new URLSearchParams();
  if (typeof isActive === 'boolean') {
    params.append('isActive', String(isActive));
  }
  if (pagination?.pageNumber !== undefined) {
    params.append('pageNumber', String(pagination.pageNumber));
  }
  if (pagination?.pageSize !== undefined) {
    params.append('pageSize', String(pagination.pageSize));
  }
  const queryString = params.toString() ? `?${params.toString()}` : '';
  const response = await api.get<GetIsoStandardsResponse>(`/admin/iso-standards${queryString}`);
  if (pagination?.pageNumber !== undefined || pagination?.pageSize !== undefined) {
    const paged = parsePagedResponse<IsoStandard>(
      response,
      pagination?.pageNumber ?? 1,
      pagination?.pageSize ?? 7,
    );
    return {
      total: paged.totalCount,
      data: paged.items,
      pages: paged.totalPages,
      currentPage: paged.currentPage,
      pageSize: paged.pageSize,
    };
  }
  return response.data;
}

export async function getIsoStandardById(id: string): Promise<IsoStandard> {
  const response = await api.get(`/admin/iso-standards/${id}`);
  return response.data;
}

export async function createIsoStandard(data: {
  name: string;
  code: string;
  description?: string;
}): Promise<IsoStandard> {
  const response = await api.post('/admin/iso-standards', data);
  return response.data;
}

export async function updateIsoStandard(
  id: string,
  data: {
    name: string;
    code: string;
    description?: string;
  }
): Promise<void> {
  await api.put(`/admin/iso-standards/${id}`, data);
}

export async function updateIsoStandardStatus(id: string, isActive: boolean): Promise<void> {
  await api.patch(`/admin/iso-standards/${id}/status`, isActive, {
    headers: { 'Content-Type': 'application/json' },
  });
}

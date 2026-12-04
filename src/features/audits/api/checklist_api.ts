import axios_instance from '../../../shared/api/axios_instance';
import {
  getAllPages,
  parsePagedResponse,
  type PagedResponse,
  type PaginationQuery,
} from '../../../shared/api/pagination';

export interface ChecklistItem {
  id: string;
  question: string;
  description: string | null;
  clauseRef: string;
  orderIndex: number;
}


export interface ChecklistListItem {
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

export interface ChecklistDetail {
  id: string;
  title: string;
  standard: string;
  department: string;
  createdAt: string;
  items: ChecklistItem[];
}

export interface ChecklistItemsResponse {
  checklistId: string;
  title: string;
  standard: string;
  department: string;
  totalItems: number; 
  items: ChecklistItem[];
}

export interface ChecklistListParams extends PaginationQuery {
  isoStandardId?: string;
  departmentId?: string;
  isSystemTemplate?: boolean;
}

export async function getChecklists(
  isoStandardId?: string,
  departmentId?: string,
  pagination?: PaginationQuery,
): Promise<ChecklistListItem[]> {
  if (pagination?.pageNumber !== undefined || pagination?.pageSize !== undefined) {
    const paged = await getChecklistsPage({
      isoStandardId,
      departmentId,
      pageNumber: pagination.pageNumber,
      pageSize: pagination.pageSize,
    });
    return paged.items;
  }

  const { items } = await getAllPages((pageNumber, pageSize) =>
    getChecklistsPage({ isoStandardId, departmentId, pageNumber, pageSize }),
  );
  return items;
}

export async function getChecklistsPage(
  params: ChecklistListParams = {},
): Promise<PagedResponse<ChecklistListItem>> {
  const pageNumber = params.pageNumber ?? 1;
  const pageSize = params.pageSize ?? 10;
  const response = await axios_instance.get<ChecklistListItem[]>('/checklists', {
    params: {
      ...(params.isoStandardId ? { isoStandardId: params.isoStandardId } : {}),
      ...(params.departmentId ? { departmentId: params.departmentId } : {}),
      ...(typeof params.isSystemTemplate === 'boolean'
        ? { isSystemTemplate: params.isSystemTemplate }
        : {}),
      pageNumber,
      pageSize,
    },
  });
  return parsePagedResponse<ChecklistListItem>(response, pageNumber, pageSize);
}


export async function getChecklistById(id: string): Promise<ChecklistDetail> {
  const response = await axios_instance.get<ChecklistDetail>(`/checklists/${id}`);
  return response.data;
}

export async function getChecklistItems(checklistId: string): Promise<ChecklistItemsResponse> {
  const response = await axios_instance.get<ChecklistItemsResponse>(`/checklists/${checklistId}/items`);
  return response.data;
}

export async function deleteChecklist(id: string): Promise<void> {
  await axios_instance.delete(`/checklists/${id}`);
}

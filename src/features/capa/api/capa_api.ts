import axios_instance from '../../../shared/api/axios_instance';
import { translateActivityDescription } from '../../../shared/utils/backend_text';
import {
  buildPaginationParams,
  getAllPages,
  parsePagedResponse,
  type PagedResponse,
} from '../../../shared/api/pagination';

// Enum / string status dari backend
export type CapaStatus = string;

export interface CapaAction {
  id: string;
  capaId?: string | null;
  description: string;
  doneById?: string | null;
  doneByName?: string | null;
  doneAt: string;
}

export interface CapaCloseOut {
  id: string;
  capaId?: string | null;
  isEffective: boolean;
  verificationNotes: string;
  verifiedById?: string | null;
  verifiedByName?: string | null;
  verifiedAt: string;
}

// Response DTO dari GET /api/capas, /api/capas/{id}, /api/capas/overdue.
export interface Capa {
  id: string;
  findingId: string;
  findingTitle: string;
  findingCategory: string;
  rootCause: string;
  correctiveAction: string;
  preventiveAction?: string | null;
  deadline: string; // DateOnly -> "yyyy-MM-dd"
  status: CapaStatus;
  statusId?: string;
  statusName?: string;
  picId?: string | null;
  picName?: string | null;
  createdAt: string;
  closedAt?: string | null;
  updatedAt?: string | null;
  actions: CapaAction[];
  closeOut?: CapaCloseOut | null;
}

export function normalizeCapa(c: any): Capa {
  if (!c) return c;
  const rawStatus = c.statusName || (typeof c.status === 'string' ? c.status : c.status?.name) || 'Open';

  return {
    ...c,
    status: rawStatus,
    statusId: c.statusId || c.status?.id || '',
    statusName: c.statusName || c.status?.name || rawStatus,
    findingTitle: c.findingTitle || 'Untitled Finding',
    findingCategory: c.findingCategory || '',
    rootCause: c.rootCause || '',
    correctiveAction: c.correctiveAction || '',
    actions: Array.isArray(c.actions)
      ? c.actions.map((action: CapaAction) => ({
          ...action,
          description: translateActivityDescription(action.description),
        }))
      : [],
  };
}

// Body POST /api/capas/finding/{findingId} (CreateCapaRequest).
// Catatan: form "Create CAPA" di desain punya field Title, Description, Action
// Plan. Title tidak ada di backend (dipakai lokal saja di form). Description
// -> rootCause, Action Plan -> correctiveAction. Lihat catatan di
// create_capa_page.tsx / use_create_capa.ts.
export interface CreateCapaPayload {
  rootCause: string;
  correctiveAction: string;
  preventiveAction?: string;
  deadline: string; // "yyyy-MM-dd"
  picId?: string;
  picName?: string;
}

// Body PUT /api/capas/{id} (UpdateCapaRequestDto).
export interface UpdateCapaPayload {
  rootCause: string;
  correctiveAction: string;
  preventiveAction?: string;
  deadline: string;
  picId?: string;
  picName?: string;
}

// Body POST /api/capas/{id}/actions (AddCapaActionRequest).
export interface AddCapaActionPayload {
  description: string;
  doneById: string;
}

// Body POST /api/capas/{id}/closeout (CloseOutVerificationRequest).
export interface CloseOutPayload {
  isEffective: boolean;
  verificationNotes: string;
  verifiedById: string;
}

export interface CapaListParams {
  statusName?: CapaStatus;
  /** @deprecated Use statusName instead. Mapped to statusName on request. */
  status?: CapaStatus;
  operational?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

// Label untuk badge status di list & detail.
export const capaStatusLabel: Record<CapaStatus, string> = {
  Open: 'Open',
  InProgress: 'In Progress',
  Closed: 'Done',
};

function buildCapaQueryParams(params: CapaListParams = {}): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {};
  const statusName = params.statusName ?? params.status;
  if (statusName) query.statusName = statusName;
  if (params.operational) query.operational = true;
  Object.assign(query, buildPaginationParams(params));
  return query;
}

// GET /api/capas?statusName=&pageNumber=&pageSize=
export async function getCapas(params: CapaListParams = {}): Promise<Capa[]> {
  if (params.pageNumber !== undefined || params.pageSize !== undefined) {
    const paged = await getCapasPage(params);
    return paged.items;
  }

  const { items } = await getAllPages((pageNumber, pageSize) =>
    getCapasPage({ ...params, pageNumber, pageSize }),
  );
  return items;
}

// GET /api/capas (paginated)
export async function getCapasPage(params: CapaListParams = {}): Promise<PagedResponse<Capa>> {
  const pageNumber = params.pageNumber ?? 1;
  const pageSize = params.pageSize ?? 10;
  const res = await axios_instance.get<any[]>('/capas', {
    params: buildCapaQueryParams({ ...params, pageNumber, pageSize }),
  });
  const paged = parsePagedResponse<any>(res, pageNumber, pageSize);
  return {
    ...paged,
    items: paged.items.map(normalizeCapa),
  };
}

// GET /api/capas/overdue
export async function getOverdueCapas(): Promise<Capa[]> {
  const res = await axios_instance.get<any[]>('/capas/overdue');
  return (res.data || []).map(normalizeCapa);
}

// GET /api/capas/{id}
export async function getCapa(id: string): Promise<Capa> {
  const res = await axios_instance.get<any>(`/capas/${id}`);
  return normalizeCapa(res.data);
}

// POST /api/capas/finding/{findingId}
export async function createCapaFromFinding(findingId: string, payload: CreateCapaPayload): Promise<Capa> {
  const res = await axios_instance.post<Capa>(`/capas/finding/${findingId}`, payload);
  return res.data;
}

// PUT /api/capas/{id}
export async function updateCapa(id: string, payload: UpdateCapaPayload) {
  const res = await axios_instance.put(`/capas/${id}`, payload);
  return res.data;
}

// PATCH /api/capas/{id}/status (body = Guid statusId dalam format JSON).
export async function updateCapaStatus(id: string, statusIdOrName: string) {
  let finalStatusId = statusIdOrName;
  const GUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!GUID_REGEX.test(finalStatusId)) {
    try {
      const res = await axios_instance.get<any[]>('/system-config/capa-statuses');
      const norm = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');
      const target = norm(statusIdOrName);
      const found = res.data.find((item: any) => norm(item.name) === target);
      if (found?.id) {
        finalStatusId = found.id;
      }
    } catch {
      // fallback
    }
  }

  const res = await axios_instance.patch(`/capas/${id}/status`, JSON.stringify(finalStatusId), {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

// POST /api/capas/{id}/actions
export async function addCapaAction(id: string, payload: AddCapaActionPayload): Promise<CapaAction> {
  const res = await axios_instance.post<CapaAction>(`/capas/${id}/actions`, payload);
  return res.data;
}

// POST /api/capas/{id}/closeout
export async function closeOutCapa(id: string, payload: CloseOutPayload): Promise<CapaCloseOut> {
  const res = await axios_instance.post<CapaCloseOut>(`/capas/${id}/closeout`, payload);
  return res.data;
}

// DELETE /api/capas/{id}
export async function deleteCapa(id: string) {
  const res = await axios_instance.delete(`/capas/${id}`);
  return res.data;
}

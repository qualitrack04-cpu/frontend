import api from '../../../shared/api/axios_instance';
import {
  getAllPages,
  parsePagedResponse,
  type PagedResponse,
  type PaginationQuery,
} from '../../../shared/api/pagination';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  profilePhotoUrl: string | null;
  createdAt: string;
}

export interface GetUsersResponse {
  total: number;
  data: User[];
  pages?: number;
  currentPage?: number;
  pageSize?: number;
}

async function fetchUsersPaged(
  search?: string,
  role?: string,
  status?: string,
  pagination?: PaginationQuery,
): Promise<PagedResponse<User>> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (role) params.append('role', role);
  if (status) params.append('status', status);
  const pageNumber = pagination?.pageNumber ?? 1;
  const pageSize = pagination?.pageSize ?? 7;
  params.append('pageNumber', String(pageNumber));
  params.append('pageSize', String(pageSize));
  const queryString = `?${params.toString()}`;

  const fetchEndpoint = async () => {
    try {
      // Prefer /admin/users which includes ProfilePhotoUrl, full role names, search, and status
      return await api.get(`/admin/users${queryString}`);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        return await api.get(`/users${queryString}`);
      }
      throw err;
    }
  };

  const response = await fetchEndpoint();
  return parsePagedResponse<User>(response, pageNumber, pageSize);
}

export async function getUsers(
  search?: string,
  role?: string,
  status?: string,
  pagination?: PaginationQuery,
): Promise<GetUsersResponse> {
  if (pagination?.pageNumber !== undefined || pagination?.pageSize !== undefined) {
    const paged = await fetchUsersPaged(search, role, status, pagination);
    return {
      total: paged.totalCount,
      data: paged.items,
      pages: paged.totalPages,
      currentPage: paged.currentPage,
      pageSize: paged.pageSize,
    };
  }

  const { items, totalCount } = await getAllPages((pageNumber, pageSize) =>
    fetchUsersPaged(search, role, status, { pageNumber, pageSize }),
  );
  return {
    total: totalCount,
    data: items,
  };
}

export async function getUserById(id: string): Promise<User> {
  try {
    const response = await api.get(`/users/${id}`);
    return response.data;
  } catch (err: any) {
    if (err.response?.status === 404) {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    }
    throw err;
  }
}

export async function updateUser(id: string, data: { fullName: string; email: string }): Promise<void> {
  try {
    await api.put(`/users/${id}`, data);
  } catch (err: any) {
    if (err.response?.status === 404) {
      await api.put(`/admin/users/${id}`, data);
      return;
    }
    throw err;
  }
}

export async function updateUserRole(id: string, role: string): Promise<void> {
  try {
    await api.patch(`/admin/users/${id}/role`, { role });
  } catch (err: any) {
    if (err.response?.status === 404) {
      await api.patch(`/users/${id}/role`, { role });
      return;
    }
    throw err;
  }
}

export async function updateUserStatus(id: string, status: string): Promise<void> {
  try {
    await api.patch(`/admin/users/${id}/status`, { status });
  } catch (err: any) {
    if (err.response?.status === 404) {
      await api.patch(`/users/${id}/status`, { status });
      return;
    }
    throw err;
  }
}

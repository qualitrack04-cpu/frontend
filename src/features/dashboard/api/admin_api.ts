import api from '../../../shared/api/axios_instance';
import {
  extractActivityActorName,
  translateActivityDescription,
} from '../../../shared/utils/backend_text';

export interface AdminActivity {
  activityType: string;
  description: string;
  userName?: string;
  timestamp: string;
  relatedId?: string;
}

export interface AdminRecentChange {
  action: string;
  entityType: string;
  entityName: string;
  description: string;
  timestamp: string;
}

export interface AdminDashboardSummary {
  totalUsers: number;
  totalIsoStandards: number;
  totalDepartments: number;
  totalChecklistTemplates: number;
  totalSpcUnits: number;
  recentActivities: AdminActivity[];
  recentChanges: AdminRecentChange[];
}

export async function getAdminDashboard(): Promise<AdminDashboardSummary> {
  const response = await api.get<AdminDashboardSummary>('/admin/dashboard');
  const data = response.data;
  return {
    ...data,
    recentActivities: Array.isArray(data?.recentActivities)
      ? data.recentActivities.map((item) => ({
          ...item,
          userName: item.userName || extractActivityActorName(item.description) || undefined,
          description: translateActivityDescription(item.description),
        }))
      : [],
    recentChanges: Array.isArray(data?.recentChanges)
      ? data.recentChanges.map((item) => ({
          ...item,
          description: translateActivityDescription(item.description),
        }))
      : [],
  };
}

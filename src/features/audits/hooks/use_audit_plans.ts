import { useState, useEffect, useMemo, useCallback } from 'react';
import { getAuditPlans, deleteAuditPlan, type AuditPlan } from '../api/audit_plan_api';
import { parseUtcDate, toLocalIsoDate } from '../../../shared/utils/date_utils';

export type AuditTab = 'all' | 'priority';

export function useAuditPlans() {
  const [allAudits, setAllAudits] = useState<AuditPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<AuditTab>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAuditPlans();
      setAllAudits(data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to load audit plans');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = useCallback(async (id: string) => {
    if (!window.confirm('Audit plan will be deleted permanently. Are you sure you want to delete this audit?')) {
      return;
    }
    try {
      await deleteAuditPlan(id);
      setAllAudits((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to delete audit plan');
    }
  }, []);

  const audits = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const getScheduleDateMs = (audit: AuditPlan) => {
      const raw = audit.schedules[0]?.scheduledDate;
      if (!raw) return Number.MAX_SAFE_INTEGER;
      const parsed = parseUtcDate(raw) ?? new Date(raw);
      return Number.isNaN(parsed.getTime()) ? Number.MAX_SAFE_INTEGER : parsed.getTime();
    };

    const isAuditOverdue = (audit: AuditPlan) => {
      const schedule = audit.schedules[0];
      if (!schedule || schedule.isFinished) return false;
      const scheduledDate = parseUtcDate(schedule.scheduledDate) ?? new Date(schedule.scheduledDate);
      const auditDate = new Date(scheduledDate.getFullYear(), scheduledDate.getMonth(), scheduledDate.getDate());
      return auditDate < today;
    };

    // Jika user memilih tanggal di kalender, tampilkan seluruh jadwal pada tanggal tersebut (termasuk riwayat selesai)
    let baseList = allAudits;
    if (selectedDate) {
      baseList = allAudits.filter((a) =>
        (a.schedules ?? []).some((s) => {
          if (!s.scheduledDate) return false;
          const d = parseUtcDate(s.scheduledDate) ?? new Date(s.scheduledDate);
          return !Number.isNaN(d.getTime()) && toLocalIsoDate(d) === selectedDate;
        })
      );
    } else {
      // 1. Saring audit yang selesai lebih dari 24 jam lalu (sesuai Mobile)
      baseList = allAudits.filter((a) => {
        const schedule = a.schedules[0];
        if (!schedule || !schedule.isFinished) return true;
        if (!schedule.completedAt) return true;
        const completedDate = parseUtcDate(schedule.completedAt) ?? new Date(schedule.completedAt);
        const completedTime = completedDate.getTime();
        const diffHours = (now.getTime() - completedTime) / (1000 * 60 * 60);
        return diffHours <= 24;
      });
    }

    // 2. Tab filter: 'priority' mencakup priority flag ATAU overdue (sesuai Mobile)
    const filtered = tab === 'priority'
      ? baseList.filter((a) => a.priority === 'Priority' || isAuditOverdue(a))
      : baseList;

    // 3. Sorting: audit belum selesai di atas dan diurutkan berdasarkan jadwal terdekat, selesai di bawah
    return [...filtered].sort((a, b) => {
      const aFinished = !!a.schedules[0]?.isFinished;
      const bFinished = !!b.schedules[0]?.isFinished;
      if (aFinished !== bFinished) {
        return aFinished ? 1 : -1;
      }
      return getScheduleDateMs(a) - getScheduleDateMs(b);
    });
  }, [allAudits, tab, selectedDate]);

  return {
    audits,
    allAudits,
    loading,
    error,
    tab,
    setTab,
    selectedDate,
    setSelectedDate,
    handleDelete,
  };
}
import { useState, useEffect, useMemo, useCallback } from 'react';
import { getAuditPlans, getAuditPlansPage, deleteAuditPlan, type AuditPlan } from '../api/audit_plan_api';
import { parseUtcDate, toLocalIsoDate } from '../../../shared/utils/date_utils';

import { useFetch } from '../../../shared/hooks/use_fetch';

export type AuditTab = 'all' | 'priority' | 'overdue';

const PAGE_SIZE = 10;

export function useAuditPlans() {
  const [allAudits, setAllAudits] = useState<AuditPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTabState] = useState<AuditTab>('all');
  const [selectedDate, setSelectedDateState] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const setTab = (value: AuditTab) => {
    setTabState(value);
    setCurrentPage(1);
  };

  const setSelectedDate = (value: string | null) => {
    setSelectedDateState(value);
    setCurrentPage(1);
  };

  const operational = useFetch(
    () => selectedDate
      ? Promise.resolve(null)
      : getAuditPlansPage({
          operational: true,
          filter: tab,
          pageNumber: currentPage,
          pageSize: PAGE_SIZE,
        }),
    [tab, currentPage, selectedDate, revision],
  );

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => active ? getAuditPlans() : undefined)
      .then((data) => {
        if (active && data !== undefined) {
          setAllAudits(data);
        }
      })
      .catch((err: any) => {
        if (active) {
          setError(err.response?.data?.message ?? 'Failed to load audit plans');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    if (!window.confirm('Audit plan will be deleted permanently. Are you sure you want to delete this audit?')) {
      return;
    }
    try {
      await deleteAuditPlan(id);
      setAllAudits((prev) => prev.filter((a) => a.id !== id));
      setRevision((value) => value + 1);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to delete audit plan');
    }
  }, []);

  const audits = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const parseScheduleTimeMs = (raw?: string | null) => {
      if (!raw) return Number.MAX_SAFE_INTEGER;
      const parsed = parseUtcDate(raw) ?? new Date(raw);
      return Number.isNaN(parsed.getTime()) ? Number.MAX_SAFE_INTEGER : parsed.getTime();
    };

    const getScheduleDateMs = (audit: AuditPlan) =>
      parseScheduleTimeMs(audit.schedules[0]?.scheduledDate);

    const getCompletedDateMs = (audit: AuditPlan) =>
      parseScheduleTimeMs(audit.schedules[0]?.completedAt ?? audit.schedules[0]?.scheduledDate);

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
      : tab === 'overdue'
        ? baseList.filter(isAuditOverdue)
        : baseList;

    // 3. Sorting (sesuai Mobile 27a2a2e):
    //    - Audit belum selesai di atas selesai
    //    - Selesai diurutkan berdasarkan completedAt ?? scheduledDate ascending (paling baru selesai di bawah)
    //    - Belum selesai: overdue di atas, lalu scheduledDate terdekat, lalu judul A-Z
    return [...filtered].sort((a, b) => {
      const aFinished = !!a.schedules[0]?.isFinished;
      const bFinished = !!b.schedules[0]?.isFinished;
      if (aFinished !== bFinished) {
        return aFinished ? 1 : -1;
      }

      if (aFinished) {
        const completedDiff = getCompletedDateMs(a) - getCompletedDateMs(b);
        return completedDiff !== 0
          ? completedDiff
          : (a.title ?? '').localeCompare(b.title ?? '');
      }

      const aOverdue = isAuditOverdue(a);
      const bOverdue = isAuditOverdue(b);
      if (aOverdue !== bOverdue) {
        return aOverdue ? -1 : 1;
      }

      const scheduleDiff = getScheduleDateMs(a) - getScheduleDateMs(b);
      return scheduleDiff !== 0
        ? scheduleDiff
        : (a.title ?? '').localeCompare(b.title ?? '');
    });
  }, [allAudits, tab, selectedDate]);

  const totalResults = selectedDate
    ? audits.length
    : operational.data?.totalCount ?? 0;

  if (
    !selectedDate &&
    !operational.loading &&
    !operational.error &&
    operational.data &&
    operational.data.currentPage === currentPage
  ) {
    const lastPage = Math.max(1, operational.data.totalPages);

    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }

  return {
    audits: selectedDate
      ? audits
      : operational.loading || operational.error
        ? []
        : operational.data?.items ?? [],
    allAudits,
    loading: selectedDate ? loading : operational.loading,
    error: selectedDate ? error : operational.error ?? error,
    currentPage,
    setCurrentPage,
    totalResults,
    pageSize: PAGE_SIZE,
    tab,
    setTab,
    selectedDate,
    setSelectedDate,
    handleDelete,
  };
}
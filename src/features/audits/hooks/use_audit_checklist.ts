import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuditPlanById, type AuditPlan, type ScheduleResponse } from '../api/audit_plan_api';
import {
  createAuditSession,
  getAuditSessionByScheduleId,
  type AuditSession,
} from '../api/audit_session_api';
import { getResponsesBySession, saveResponseProgress } from '../api/audit_response_api';
import {
  getChecklists,
  getChecklistItems,
  type ChecklistListItem,
  type ChecklistItem,
} from '../api/checklist_api';
import { createFinding, getFindingsBySession, updateFinding } from '../../findings/api/findings_api';

export type ItemStatus = 'pending' | 'pass' | 'fail';

export interface ChecklistItemState extends ChecklistItem {
  status: ItemStatus;
  responseId: string | null; 
  showFindingInput: boolean;
  findingSubmitted: boolean;
  findingText?: string;
  findingId?: string;
}

export function useAuditChecklist(planId: string, scheduleId: string) {
  const [plan, setPlan] = useState<AuditPlan | null>(null);
  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [session, setSession] = useState<AuditSession | null>(null);
  const [items, setItems] = useState<ChecklistItemState[]>([]);

  const [needsChecklistSelection, setNeedsChecklistSelection] = useState(false);
  const [checklistOptions, setChecklistOptions] = useState<ChecklistListItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadItemsForSession = useCallback(async (sessionData: AuditSession) => {
    const [checklistItemsResponse, responses, findings] = await Promise.all([
      getChecklistItems(sessionData.checklistId),
      getResponsesBySession(sessionData.id),
      getFindingsBySession(sessionData.id).catch(() => []),
    ]);

    const merged: ChecklistItemState[] = checklistItemsResponse.items.map((item) => {
      const existing = responses.find((r) => r.checklistItemId === item.id);
      const existingFinding = findings.find(
        (f) =>
          f.checklistItemId === item.id ||
          (f.title === item.question && f.clauseRef === item.clauseRef)
      );
      const status: ItemStatus = !existing ? 'pending' : existing.isPassed ? 'pass' : 'fail';
      const findingText = existingFinding?.description || existing?.notes || '';
      return {
        ...item,
        status,
        responseId: existing?.id ?? null,
        showFindingInput: false,
        findingSubmitted: Boolean(existingFinding || (status === 'fail' && existing?.notes)),
        findingText,
        findingId: existingFinding?.id,
      };
    });
    setItems(merged);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setSession(null);
      setItems([]);
      setNeedsChecklistSelection(false);
      setChecklistOptions([]);

      try {
        const planData = await getAuditPlanById(planId);
        if (cancelled) return;
        setPlan(planData);

        const scheduleData = planData.schedules.find((s) => s.id === scheduleId) ?? null;
        setSchedule(scheduleData);
        if (!scheduleData) {
          setError('Audit schedule not found in this audit plan');
          return;
        }
        
        let sessionData = await getAuditSessionByScheduleId(scheduleId);
        if (cancelled) return;

        if (!sessionData) {
          const checklists = await getChecklists();
          if (cancelled) return;
          
          const exactMatches = checklists.filter(
            (c) => c.title === scheduleData.clauseRef && c.departmentName === scheduleData.department
          );
          const titleMatches =
            exactMatches.length > 0
              ? exactMatches
              : checklists.filter((c) => c.title === scheduleData.clauseRef);
          const withItems = titleMatches.filter((c) => c.itemCount > 0);
          const matched = withItems[0] ?? titleMatches[0];

          if (!matched) {
            const sameDept = checklists.filter((c) => c.departmentName === scheduleData.department);
            const preferredDept = sameDept.filter((c) => c.itemCount > 0);
            setChecklistOptions(
              preferredDept.length > 0
                ? preferredDept
                : sameDept.length > 0
                  ? sameDept
                  : checklists
            );
            setNeedsChecklistSelection(true);
            return;
          }

          try {
            sessionData =await createAuditSession(scheduleId, matched.id);
          } catch {
            sessionData = await getAuditSessionByScheduleId(scheduleId);
          }
          if (cancelled) return;
        }
        
        if (!sessionData) {
          setError('Failed to start audit session');
          return;
        }

        setSession(sessionData);
        await loadItemsForSession(sessionData);
      } catch (err: any) {
        if (!cancelled) setError(err.response?.data?.message ?? 'Failed to load audit checklist');
      } finally {
        if (!cancelled) setLoading(false);
      }        
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [planId, scheduleId, loadItemsForSession]);

  const selectChecklist = useCallback(
    async (checklistId: string) => {
      setLoading(true);
      setError(null);
      try {
        const sessionData = await createAuditSession(scheduleId, checklistId);
        setSession(sessionData);
        setNeedsChecklistSelection(false);
        await loadItemsForSession(sessionData);
      } catch (err: any) {
        setError(err.response?.data?.message ?? 'Failed to start audit session');
      } finally {
        setLoading(false);
      }
    },
    [scheduleId, loadItemsForSession]
  );

  const markStatus = useCallback(
    async (itemId: string, status: 'pass' | 'fail') => {
      if (!session) return;

      setItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? { ...it, status, showFindingInput: status === 'fail' && !it.findingSubmitted }
            : it
        )
      );

      try {
        await saveResponseProgress(session.id, itemId, status === 'pass');
        const responses = await getResponsesBySession(session.id);
        const record = responses.find((r) => r.checklistItemId === itemId);
        if (record) {
          setItems((prev) =>
            prev.map((it) => (it.id === itemId ? { ...it, responseId: record.id } : it))
          );
        }
      } catch (err: any) {
        setError(err.response?.data?.message ?? 'Failed to save answer');
      }
    },
    [session]
  );

  const submitFinding = useCallback(
    async (itemId: string, description: string) => {
      if (!session || !schedule) return false;
      const item = items.find((it) => it.id === itemId);
      if (!item) return false;

      try {
        let findingId = item.findingId;
        if (findingId) {
          await updateFinding(findingId, {
            title: item.question,
            department: schedule.department,
            description,
            clauseRef: item.clauseRef,
            category: 'Minor NC',
          });
        } else {
          const created = await createFinding({
            sessionId: session.id,
            checklistItemId: itemId,
            description,
            title: item.question,
            department: schedule.department,
            clauseRef: item.clauseRef,
            category: 'MinorNC',
          });
          findingId = created?.id;

          if (!findingId) {
            throw new Error('Finding ID is missing');
          }

          const savedFindingId = findingId;

          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, findingId: savedFindingId }
                : it
            )
          );
        }

        await saveResponseProgress(session.id, itemId, false, description);

        setItems((prev) =>
          prev.map((it) =>
            it.id === itemId
              ? {
                  ...it,
                  showFindingInput: false,
                  findingSubmitted: true,
                  findingText: description,
                  findingId: findingId ?? it.findingId,
                }
              : it
          )
        );
        return true;
      } catch (err: any) {
        setError(err.response?.data?.message ?? 'Failed to save finding');
        return false;
      }
    },
    [session, schedule, items]
  );

  const pendingCount = items.filter((it) => it.status === 'pending').length;
  const completionPercent =
    items.length === 0 ? 0 : Math.round(((items.length - pendingCount) / items.length) * 100);

  return {
    plan,
    schedule,
    session,
    items,
    needsChecklistSelection,
    checklistOptions,
    selectChecklist,
    loading,
    error,
    pendingCount,
    completionPercent,
    markStatus,
    submitFinding,
    navigate,
  };
}
import { useCallback, useEffect, useState } from 'react';
import { getAuditPlanById } from '../api/audit_plan_api';
import {
  getAuditSessionByScheduleId,
  getSessionSummary,
} from '../api/audit_session_api';
import { getChecklistItems } from '../api/checklist_api';
import { getResponsesBySession } from '../api/audit_response_api';
import { getAuditResponseEvidence } from '../api/upload_api';
import {
  getFindingsBySession,
  getFindingPhotos,
} from '../../findings/api/findings_api';
import { useAsyncResource } from '../../../shared/hooks/use_async_resource';
import {
  buildEvidenceTargets,
  loadReportEvidence,
  type ReportEvidence,
} from './report_evidence';

export interface ChecklistResultItem {
  id: string;
  question: string;
  status: 'pass' | 'fail' | 'pending';
  evidence: ReportEvidence[];
}

function formatReportError(error: unknown): string {
  const err = error as {
    response?: { data?: { message?: string } };
    message?: string;
  } | null;

  return err?.response?.data?.message ??
    err?.message ??
    'Failed to load audit report';
}

export function useAuditReport(planId: string, scheduleId: string) {
  const fetchReport = useCallback(async () => {
    const plan = await getAuditPlanById(planId);
    const schedule = plan.schedules.find(
      (item) => item.id === scheduleId,
    );

    if (!schedule) throw new Error('Audit schedule not found');

    const session = await getAuditSessionByScheduleId(scheduleId);

    if (!session) throw new Error('Audit session not found');

    const [summary, checklist, responses] = await Promise.all([
      getSessionSummary(session.id),
      getChecklistItems(session.checklistId),
      getResponsesBySession(session.id),
    ]);

    const responseMap = new Map(
      responses.map((response) => [
        response.checklistItemId,
        response,
      ]),
    );

    const results: ChecklistResultItem[] = checklist.items.map(
      (item) => {
        const response = responseMap.get(item.id);

        return {
          id: item.id,
          question: item.question,
          status: !response
            ? 'pending'
            : response.isPassed ? 'pass' : 'fail',
          evidence: [],
        };
      },
    );

    return { plan, schedule, session, summary, results, responses };
  }, [planId, scheduleId]);

  const {
    data, loading, error,
  } = useAsyncResource<
    Awaited<ReturnType<typeof fetchReport>> | null
  >(fetchReport, null, formatReportError);

  const report = loading || error ? null : data;

  const [revision, setRevision] = useState(0);

  const [evidenceResult, setEvidenceResult] = useState<{
    report: NonNullable<typeof report>;
    revision: number;
    byItem: Map<string, ReportEvidence[]>;
    warning: boolean;
  } | null>(null);

  const currentEvidence =
    evidenceResult?.report === report &&
    evidenceResult?.revision === revision
      ? evidenceResult
      : null;

  useEffect(() => {
    if (!report) return;

    const controller = new AbortController();

    async function load() {
      if (!report) return;

      let findings: Awaited<
        ReturnType<typeof getFindingsBySession>
      > = [];

      let warning = false;

      try {
        findings = await getFindingsBySession(report.session.id);
      } catch {
        warning = true;
      }

      if (controller.signal.aborted) return;

      const targets = buildEvidenceTargets(
        report.responses,
        findings,
        report.results.map((item) => item.id),
      );

      const result = await loadReportEvidence(
        targets,
        (target) => target.source === 'response'
          ? getAuditResponseEvidence(
              target.sourceId, controller.signal,
            )
          : getFindingPhotos(
              target.sourceId, controller.signal,
            ),
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setEvidenceResult({
          report,
          revision,
          byItem: result.byItem,
          warning: warning || result.failed > 0,
        });
      }
    }

    void load().catch(() => {
      if (!controller.signal.aborted) {
        setEvidenceResult({
          report,
          revision,
          byItem: new Map(),
          warning: true,
        });
      }
    });

    return () => controller.abort();
  }, [report, revision]);

  const results = (report?.results ?? []).map((item) => ({
    ...item,
    evidence: currentEvidence?.byItem.get(item.id) ?? [],
  }));

  return {
    plan: report?.plan ?? null,
    schedule: report?.schedule ?? null,
    session: report?.session ?? null,
    summary: report?.summary ?? null,
    results,
    loading,
    error,
    evidenceLoading: report !== null && currentEvidence === null,
    evidenceWarning: currentEvidence?.warning ?? false,
    retryEvidence: () => setRevision((value) => value + 1),
  };
}

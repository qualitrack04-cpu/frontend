export interface ReportEvidence {
  key: string;
  fileName: string;
  url: string;
}

export interface EvidenceFile {
  id: string;
  fileName?: string | null;
  url: string;
}

export interface EvidenceTarget {
  itemId: string;
  source: 'response' | 'finding';
  sourceId: string;
}

export function buildEvidenceTargets(
  responses: {
    id: string;
    checklistItemId: string;
    isPassed: boolean;
  }[],
  findings: {
    id: string;
    checklistItemId?: string | null;
  }[],
  checklistIds: string[],
): EvidenceTarget[] {
  const validIds = new Set(checklistIds);
  const targets: EvidenceTarget[] = [];
  const seen = new Set<string>();

  function add(target: EvidenceTarget) {
    const key = JSON.stringify(target);
    if (seen.has(key)) return;
    seen.add(key);
    targets.push(target);
  }

  for (const response of responses) {
    if (response.isPassed && validIds.has(response.checklistItemId)) {
      add({
        itemId: response.checklistItemId,
        source: 'response',
        sourceId: response.id,
      });
    }
  }

  for (const finding of findings) {
    if (
      finding.checklistItemId &&
      validIds.has(finding.checklistItemId)
    ) {
      add({
        itemId: finding.checklistItemId,
        source: 'finding',
        sourceId: finding.id,
      });
    }
  }

  return targets;
}

export function isPdfEvidence(
  file: Pick<ReportEvidence, 'fileName' | 'url'>,
): boolean {
  return /\.pdf$/i.test(file.fileName) ||
    /\.pdf$/i.test(file.url.split(/[?#]/)[0]);
}

export async function loadReportEvidence(
  targets: EvidenceTarget[],
  fetchFiles: (target: EvidenceTarget) => Promise<EvidenceFile[]>,
  signal?: AbortSignal,
) {
  const byItem = new Map<string, ReportEvidence[]>();
  let failed = 0;

  // Bound concurrent requests without dropping successful evidence.
  for (let i = 0; i < targets.length; i += 6) {
    if (signal?.aborted) break;

    const batch = targets.slice(i, i + 6);

    const settled = await Promise.allSettled(
      batch.map(async (target) => fetchFiles(target)),
    );

    if (signal?.aborted) break;

    settled.forEach((result, index) => {
      if (result.status === 'rejected') {
        failed += 1;
        return;
      }

      const target = batch[index];
      const existing = byItem.get(target.itemId) ?? [];
      const keys = new Set(existing.map((file) => file.key));

      for (const file of result.value) {
        if (!file.url) continue;

        const key = JSON.stringify([
          target.source, target.sourceId, file.id,
        ]);

        if (keys.has(key)) continue;
        keys.add(key);

        existing.push({
          key,
          fileName: file.fileName || 'Evidence',
          url: file.url,
        });
      }

      byItem.set(target.itemId, existing);
    });
  }

  return { byItem, failed };
}

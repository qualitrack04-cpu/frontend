import axios_instance from '../../../shared/api/axios_instance';

export async function uploadAuditResponseEvidence(responseId: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios_instance.post(`/uploads/audit-response/${responseId}`, formData, {
    headers: { 'Content-Type': undefined },
  });
  return response.data;
}

export interface AuditEvidence {
  id: string;
  fileName: string;
  url: string;
}

export async function getAuditResponseEvidence(
  responseId: string,
  signal?: AbortSignal,
): Promise<AuditEvidence[]> {
  const response = await axios_instance.get<AuditEvidence[]>(
    `/uploads/audit-response/${responseId}`,
    { signal },
  );
  return response.data;
}

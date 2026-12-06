import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractActivityActorName,
  translateActivityDescription,
  translateBackendMessage,
} from '../src/shared/utils/backend_text.ts';

test('translates exact and spaced backend error or success messages', () => {
  assert.equal(
    translateBackendMessage('Audit plan berhasil di update'),
    'Audit plan updated successfully',
  );
  assert.equal(
    translateBackendMessage('Filter audit tidak valid.'),
    'Invalid audit filter',
  );
  assert.equal(
    translateBackendMessage('Session sudah selesai'),
    'Audit session is already completed.',
  );
  assert.equal(
    translateBackendMessage('Session sudah selesai, jawaban tidak bisa diubah'),
    'Audit session is already completed, responses cannot be modified.',
  );
});

test('translates interpolated backend messages with IDs, names, and inner reasons', () => {
  assert.equal(
    translateBackendMessage('Audit plan dengan ID 1234-abcd tidak ditemukan'),
    'Audit plan not found',
  );
  assert.equal(
    translateBackendMessage('Session 9999-aaaa tidak ditemukan'),
    'Audit session not found',
  );
  assert.equal(
    translateBackendMessage("ScheduledDate untuk Clause '8.5.1' wajib diisi"),
    "Scheduled date for clause '8.5.1' is required.",
  );
  assert.equal(
    translateBackendMessage('Gagal membaca file Excel: File Excel kosong'),
    'Failed to read Excel file: Excel file is empty',
  );
  assert.equal(
    translateBackendMessage('Order index harus antara 1-100'),
    'Order index must be between 1 and 100',
  );
  assert.equal(
    translateBackendMessage('Deadline wajib diisi'),
    'Target date is required',
  );
});

test('translates activity logs and preserves trailing actor names cleanly', () => {
  assert.equal(
    translateActivityDescription('Memverifikasi CAPA sebagai tidak efektif'),
    'Verified CAPA as ineffective',
  );
  assert.equal(
    translateActivityDescription('Melaporkan finding: Missing label oleh Budi Santoso'),
    'Reported finding: Missing label by Budi Santoso',
  );
  assert.equal(
    translateActivityDescription('Menyelesaikan audit: 8.1 - Production'),
    'Completed audit: 8.1 - Production',
  );
  assert.equal(
    translateActivityDescription('Menambahkan ISO Standard: ISO 9001 (9001)'),
    'Added ISO Standard: ISO 9001 (9001)',
  );
  assert.equal(
    translateActivityDescription('CAPA baru dibuat'),
    'CAPA created',
  );
  assert.equal(
    translateActivityDescription('CAPA sudah ditutup oleh Andi'),
    'CAPA closed by Andi',
  );
  assert.equal(
    extractActivityActorName('Reviewed by QA team by Budi Santoso'),
    'Budi Santoso',
  );
  assert.equal(
    extractActivityActorName('Melaporkan finding: Missing label oleh Budi Santoso'),
    'Budi Santoso',
  );
});

/**
 * Centralized translation utilities for Backend API messages and activity logs.
 * Ensures Indonesian strings returned by ASP.NET Core endpoints never appear on the English Web UI.
 */

const EXACT_AND_SUBSTRING_MAP: Record<string, string> = {
  // Department errors
  'department dengan nama atau kode yang sama sudah ada': 'A department with the same name or code already exists',
  'a department with the same name or code already exists': 'A department with the same name or code already exists',
  'department tidak ditemukan atau tidak aktif': 'Department not found or inactive',
  'department tidak ditemukan': 'Department not found',
  'department tidak valid': 'Invalid department',
  'department berhasil diaktifkan': 'Department activated successfully',
  'department berhasil dinonaktifkan': 'Department deactivated successfully',
  'department berhasil dihapus': 'Department deleted successfully',

  // Auth / User / OTP errors
  'email atau password salah.': 'Invalid email or password',
  'email atau password salah': 'Invalid email or password',
  'invalid email or password': 'Invalid email or password',
  'email sudah terdaftar tapi belum diverifikasi': 'Email is already registered but not verified yet. A new OTP has been sent.',
  'email sudah terdaftar': 'Email is already registered',
  'email sudah diverifikasi': 'Email is already verified',
  'email berhasil diverifikasi! silakan login': 'Email verified successfully! Please sign in.',
  'email berhasil diverifikasi': 'Email verified successfully! Please sign in.',
  'email belum diverifikasi': 'Email has not been verified yet',
  'email sudah dipakai user lain': 'Email is already used by another user',
  'email sudah digunakan oleh akun lain': 'Email is already used by another account',
  'email berhasil diperbarui': 'Email updated successfully',
  'cek inbox email kamu': 'Please check your inbox.',
  'akun tidak aktif atau tidak ditemukan': 'Account is inactive or not found',
  'akun tidak aktif. hubungi administrator': 'Account is inactive. Please contact your administrator',
  'user tidak ditemukan atau role tidak valid': 'User not found or invalid role',
  'user tidak ditemukan': 'User not found',
  'email tidak ditemukan': 'Email not found',
  'daftar user berhasil diambil': 'Users retrieved successfully',
  'daftar auditorinternal berhasil diambil': 'Internal auditors retrieved successfully',
  'tidak dapat mengubah role user': 'Cannot change the role of this user',
  'role admin tidak dapat didaftarkan': 'Admin role cannot be self-registered',
  'terlalu banyak percobaan': 'Too many attempts. Please try again later.',
  'kode otp salah atau kadaluarsa': 'Invalid or expired OTP code',
  'kode otp tidak valid atau sudah kadaluarsa': 'Invalid or expired OTP code',
  'kode otp baru telah dikirim': 'A new OTP code has been sent',
  'kode otp telah dikirim': 'OTP code has been sent',
  'otp tidak valid': 'Invalid OTP code',
  'otp sudah kadaluarsa': 'OTP has expired, please request a new OTP',
  'otp belum di-request': 'OTP has not been requested',
  'otp valid': 'OTP is valid',

  // Password & reset token
  'password minimal 6 karakter': 'Password must be at least 6 characters',
  'password baru dan konfirmasi password tidak sama': 'New password and confirmation password do not match',
  'password baru dan konfirmasi password tidak cocok': 'New password and confirmation password do not match',
  'password dan konfirmasi password tidak sama': 'Password and confirmation password do not match',
  'password dan konfirmasi password tidak cocok': 'Password and confirmation password do not match',
  'password dan password verification tidak sama': 'Password and confirmation password do not match',
  'password baru tidak boleh sama': 'New password cannot be the same as your current password',
  'password harus mengandung huruf besar dan huruf kecil': 'Password must contain both uppercase and lowercase letters',
  'password harus mengandung angka': 'Password must contain a number',
  'password harus mengandung karakter spesial': 'Password must contain a special character',
  'password berhasil diubah': 'Password updated successfully',
  'password berhasil direset': 'Password reset successfully, please sign in',
  'password baru wajib diisi': 'New password is required',
  'password wajib diisi': 'Password is required',
  'reset token tidak valid atau sudah kadaluarsa': 'Invalid or expired reset token',
  'reset token tidak valid': 'Invalid reset token',
  'reset token sudah kadaluarsa': 'Reset token has expired',

  // ISO Standard & SPC Unit / Analysis
  'iso standard tidak ditemukan atau tidak aktif': 'ISO Standard not found or inactive',
  'iso standard tidak ditemukan': 'ISO Standard not found',
  'iso standard tidak valid': 'Invalid ISO Standard',
  'kode iso sudah digunakan': 'ISO Code is already in use',
  'iso standard berhasil diupdate': 'ISO Standard updated successfully',
  'iso standard berhasil diaktifkan': 'ISO Standard activated successfully',
  'iso standard berhasil dinonaktifkan': 'ISO Standard deactivated successfully',
  'spc unit tidak ditemukan': 'SPC Unit not found',
  'nama unit sudah digunakan': 'Unit name is already in use',
  'symbol unit sudah digunakan': 'Unit symbol is already in use',
  'spc unit berhasil diupdate': 'SPC Unit updated successfully',
  'spc unit berhasil diaktifkan': 'SPC Unit activated successfully',
  'spc unit berhasil dinonaktifkan': 'SPC Unit deactivated successfully',
  'file harus berformat .xlsx atau .xls': 'File must be in .xlsx or .xls format',
  'file excel kosong': 'Excel file is empty',
  'tidak ada data numerik ditemukan di kolom pertama': 'No numeric data found in the first column',
  'lsl harus lebih kecil dari usl': 'LSL must be less than USL',
  'productname wajib diisi': 'Product name is required',
  'data minimal 2 nilai untuk analisis spc': 'At least 2 data values are required for SPC analysis',
  'analisis spc tidak ditemukan': 'SPC analysis not found',
  'format id tidak valid': 'Invalid ID format',

  // Role / status / config validation
  'role tidak valid. pilih:': 'Invalid role. Choose from:',
  'status tidak valid. pilih:': 'Invalid status. Choose from:',
  'status tidak valid. gunakan': 'Invalid status. Use Open, In Progress, or Closed',
  'role tidak valid': 'Invalid role',
  'role wajib diisi': 'Role is required',
  'status tidak valid': 'Invalid status',
  'nama wajib diisi': 'Name is required',
  'email wajib diisi': 'Email is required',
  'format email tidak valid': 'Invalid email format',
  'format tanggal tidak valid': 'Invalid date format',
  'timezone tidak valid': 'Invalid timezone',
  'date format berhasil diperbarui': 'Date format updated successfully',
  'timezone berhasil diperbarui': 'Timezone updated successfully',
  'gagal menghapus item': 'Failed to delete item',
  'validasi gagal. periksa kembali data yang anda kirim': 'Validation failed. Please check your input.',
  'hexacode harus': 'Hex code must be a valid #RRGGBB color',
  'severity harus antara 1': 'Severity must be between 1 and 5',

  // Registration / auth / profile
  'registrasi berhasil': 'Registration successful! Check your email for verification code.',
  'logout berhasil': 'Logged out successfully',
  'foto profil berhasil di upload': 'Profile photo uploaded successfully',
  'foto profil berhasil dihapus': 'Profile photo deleted successfully',
  'profil berhasil diupdate': 'Profile updated successfully',
  'tidak ada permintaan ganti email yang aktif': 'No active email change request',
  'tidak ada foto profil yang bisa dihapus': 'No profile photo to delete',

  // Checklist template
  'checklist template tidak ditemukan': 'Checklist template not found',
  'checklist template berhasil dibuat': 'Checklist template created successfully',
  'checklist template berhasil diupdate': 'Checklist template updated successfully',
  'checklist template berhasil dihapus': 'Checklist template deleted successfully',
  'template sistem tidak dapat diubah': 'System templates cannot be modified',
  'template sistem tidak dapat dihapus': 'System templates cannot be deleted',
  'template harus memiliki minimal 1 item': 'Template must have at least 1 item',
  'item berikut sudah digunakan dalam audit': 'One or more checklist items are already used in an audit and cannot be removed.',

  // CAPA Status & Finding Category (System Config)
  'status capa dengan nama yang sama sudah ada': 'A CAPA status with the same name already exists',
  'status capa tidak ditemukan': 'CAPA status not found',
  'status capa tidak dapat dihapus karena masih digunakan': 'CAPA status cannot be deleted because it is still in use',
  'status capa berhasil dihapus': 'CAPA status deleted successfully',
  'order index sudah digunakan oleh status lain': 'Order index is already used by another status',
  'kategori finding dengan nama yang sama sudah ada': 'A finding category with the same name already exists',
  'kategori finding tidak ditemukan': 'Finding category not found',
  'kategori finding tidak dapat dihapus karena masih digunakan oleh finding': 'Finding category cannot be deleted because it is still used by existing findings',
  'kategori finding berhasil dihapus': 'Finding category deleted successfully',

  // Finding & CAPA errors
  'category tidak valid atau tidak aktif': 'Invalid or inactive finding category',
  'finding tidak ditemukan': 'Finding not found',
  'capa action tidak ditemukan': 'CAPA action not found',
  'capa tidak ditemukan': 'CAPA not found',
  'deadline wajib diisi': 'Target date is required',
  'pic tidak ditemukan berdasarkan nama': 'PIC user not found by name',
  'pic harus diisi dengan picid atau picname': 'PIC must be specified with PIC ID or PIC name',
  'pic tidak boleh guid kosong': 'PIC cannot be empty',
  'user yang ditugaskan tidak valid atau tidak aktif': 'Assigned user is invalid or inactive',
  'status closed tidak ditemukan': 'Closed status configuration not found',
  "status 'open' tidak ditemukan": 'Open status configuration not found',
  'gagal memuat ulang capa': 'Failed to reload CAPA',
  'capa yang sudah ditutup dan terverifikasi': 'Closed and verified CAPA cannot be modified',
  'auditee tidak dapat mengubah status capa': 'Auditees cannot change CAPA status',
  'status capa berhasil diupdate': 'CAPA status updated successfully',
  'donebyid harus diisi': 'DoneById is required',
  'auditee hanya dapat menambahkan action pada capa yang ditugaskan kepadanya': 'Auditees can only add actions to CAPAs assigned to them',
  'pic tidak boleh memverifikasi capa sendiri': 'PIC cannot verify their own CAPA',
  'capa sudah memiliki verifikasi': 'CAPA has already been verified',
  'iseffective wajib diisi': 'IsEffective is required',
  'verifiedbyid harus diisi': 'VerifiedById is required',

  // Audit & Schedule & Report & Response & Session
  'data audit plan berhasil diambil': 'Audit plans retrieved successfully',
  'data audit plan ditemukan': 'Audit plan retrieved successfully',
  'audit plan tidak ditemukan': 'Audit plan not found',
  'audit plan berhasil dibuat': 'Audit plan created successfully',
  'audit plan berhasil di update': 'Audit plan updated successfully',
  'audit plan berhasil diupdate': 'Audit plan updated successfully',
  'audit plan berhasil dihapus': 'Audit plan deleted successfully',
  'filter audit tidak valid': 'Invalid audit filter',
  'data laporan audit berhasil diambil': 'Audit reports retrieved successfully',
  'detail laporan audit berhasil diambil': 'Audit report details retrieved successfully',
  'pagenumber harus >= 1': 'Page number must be at least 1 and page size must be between 1 and 100',
  'schedule yang sudah memiliki sesi audit tidak bisa dihapus': 'Schedules with existing audit sessions cannot be deleted.',
  'jadwal (clause:': 'Schedule cannot be modified because the audit is already completed.',
  'tidak dapat diubah karena audit sudah selesai': 'Cannot be modified because the audit is already completed.',
  'scheduleddate untuk clause': 'Scheduled date is required.',
  'auditor dengan nama': 'Auditor not found',
  'sesi audit tidak ditemukan': 'Audit session not found',
  'audit session tidak ditemukan': 'Audit session not found',
  'session tidak ditemukan': 'Audit session not found',
  'sesi audit sudah ada': 'Audit session already exists',
  'session belum dibuat untuk schedule ini': 'No audit session created for this schedule yet',
  'session sudah selesai, jawaban tidak bisa diubah': 'Audit session is already completed, responses cannot be modified.',
  'session sudah selesai, tidak dapat dibatalkan': 'Audit session is already completed and cannot be cancelled.',
  'session sudah selesai': 'Audit session is already completed.',
  'audit session selesai': 'Audit session completed',
  'audit session dibatalkan': 'Audit session cancelled',
  'checklist item tidak ditemukan': 'Checklist item not found',
  'checklist item tidak sesuai dengan audit session': 'Checklist item does not belong to this audit session',
  'clauseref pada checklist item belum diisi': 'Clause reference on the checklist item is not configured yet',
  'jawaban berhasil disimpan': 'Response saved successfully',
  'progress tersimpan': 'Progress saved',
  'tahun tidak valid': 'Invalid year',
  'bulan atau tahun tidak valid': 'Invalid month or year',
  'belum ada audit yang selesai': 'No completed audits yet',

  // Uploads
  'response tidak ditemukan': 'Audit response record not found',
  'upload evidence hanya untuk jawaban pass': 'Evidence upload is only available for PASS responses',
  'file tidak boleh kosong': 'File cannot be empty',
  'file tidak ditemukan': 'File not found',
  'file berhasil dihapus': 'File deleted successfully',
  'ukuran file maksimal 10 mb': 'File size must not exceed 10 MB',
  'ukuran file maksimal 5 mb': 'File size must not exceed 5 MB',
  'ukuran file melebihi batas maksimal': 'File size exceeds maximum allowed limit',
  'ekstensi file tidak diizinkan': 'File extension is not allowed. Allowed types: .jpg, .jpeg, .png, .pdf',
  'file tidak sesuai dengan tipe yang dideklarasikan': 'File content does not match allowed types',
  'tipe file tidak sesuai dengan kontennya': 'File content does not match allowed types',
  'gagal menyimpan file': 'Failed to save file',
  'file evidence berhasil di-upload': 'Evidence file uploaded successfully',
  'format warna tidak valid': 'Invalid color format. Use HEX format, e.g. #2563EB',
  'file harus berupa gambar (jpg/png/jpeg)': 'File must be an image (jpg/png/jpeg)',
  'ekstensi file tidak valid': 'Invalid file extension',
  'tidak ada logo yang bisa dihapus': 'No logo to delete',

  // Admin User Management
  'tidak dapat mengubah role user yang tidak aktif': 'Cannot change the role of an inactive user. Please activate the user first.',
  'admin tidak dapat mengubah role dirinya sendiri': 'Admins cannot change their own role.',
  'admin tidak dapat mengubah role admin lain': 'Admins cannot change the role of another Admin.',
  'tidak dapat mengubah role user menjadi admin': 'Cannot change user role to Admin.',
  'admin tidak dapat menonaktifkan dirinya sendiri': 'Admins cannot deactivate their own account.',
  'admin tidak dapat menonaktifkan admin lain': 'Admins cannot deactivate another Admin.',
  'admin tidak dapat mengubah status dirinya sendiri': 'Admins cannot change their own status.',
  'admin tidak dapat mengubah status admin lain': 'Admins cannot change the status of another Admin.',
  'data user berhasil diupdate': 'User data updated successfully',
  'role user berhasil diupdate': 'User role updated successfully',
  'status user berhasil diupdate': 'User status updated successfully',
};

// Longest phrases match first to prevent short substrings shadowing specific messages
const SORTED_MESSAGE_ENTRIES = Object.entries(EXACT_AND_SUBSTRING_MAP).sort(
  (a, b) => b[0].length - a[0].length
);

const FIELD_LABEL_MAP: Record<string, string> = {
  nama: 'Name',
  'nama lengkap': 'Full name',
  'nama iso': 'ISO name',
  'kode iso': 'ISO code',
  'nama unit': 'Unit name',
  'simbol unit': 'Unit symbol',
  'nama status': 'Status name',
  'nama kategori': 'Category name',
  'name kategori': 'Category name',
  'judul checklist': 'Checklist title',
  'judul template': 'Template title',
  'pertanyaan checklist': 'Checklist question',
  pertanyaan: 'Question',
  'password baru': 'New password',
  'konfirmasi password': 'Confirmation password',
  'date format': 'Date format',
  'order index': 'Order index',
  deadline: 'Target date',
  rootcause: 'Root cause',
  correctiveaction: 'Corrective action',
  verificationnotes: 'Verification notes',
  clauseref: 'Clause reference',
  'clause reference': 'Clause reference',
  scheduleddate: 'Scheduled date',
  title: 'Title',
  description: 'Description',
  standard: 'ISO Standard',
  'iso standard': 'ISO Standard',
  department: 'Department',
  auditor: 'Auditor',
  email: 'Email',
  password: 'Password',
  role: 'Role',
  status: 'Status',
  timezone: 'Timezone',
  hexacode: 'Hex code',
  severity: 'Severity',
};

function normalizeFieldLabel(raw: string): string {
  const cleaned = raw.trim();
  return FIELD_LABEL_MAP[cleaned.toLowerCase()] ?? cleaned;
}

const REGEX_MESSAGE_RULES: Array<{
  pattern: RegExp;
  translate: (m: RegExpMatchArray) => string;
}> = [
  {
    pattern: /^audit plan dengan id .+ tidak ditemukan\.?$/i,
    translate: () => 'Audit plan not found',
  },
  {
    pattern: /^schedule .+ tidak ditemukan\.?$/i,
    translate: () => 'Audit schedule not found',
  },
  {
    pattern: /^checklist item .+ bukan\b/i,
    translate: () => 'Checklist item does not belong to this audit session',
  },
  {
    pattern: /^checklist item .+ tidak ditemukan\.?$/i,
    translate: () => 'Checklist item not found',
  },
  {
    pattern: /^checklist .+ tidak ditemukan\.?$/i,
    translate: () => 'Checklist template not found',
  },
  {
    pattern: /^(?:sesi audit|audit session|session)\s+.+?\s+tidak ditemukan\.?$/i,
    translate: () => 'Audit session not found',
  },
  {
    pattern: /^item\s+.+?\s+bukan\b/i,
    translate: () => 'Checklist item does not belong to this template',
  },
  {
    pattern: /^scheduleddate untuk clause\s+['"]?([^'"]+)['"]?\s+wajib diisi\.?$/i,
    translate: (m) => `Scheduled date for clause '${m[1].trim()}' is required.`,
  },
  {
    pattern: /^auditor dengan nama\s+['"]?([^'"]+)['"]?\s+tidak ditemukan\.?$/i,
    translate: (m) => `Auditor '${m[1].trim()}' not found.`,
  },
  {
    pattern: /^jadwal\s*\(clause:\s*([^)]+)\)\s*tidak dapat diubah karena audit sudah selesai\.?$/i,
    translate: (m) =>
      `Schedule (Clause: ${m[1].trim()}) cannot be modified because the audit is already completed.`,
  },
  {
    pattern: /^category default\s+['"]?([^'"]+)['"]?\s+tidak ditemukan\.?$/i,
    translate: (m) => `Default category '${m[1].trim()}' not found.`,
  },
  {
    pattern: /^gagal membaca file excel:\s*(.+)$/i,
    translate: (m) => `Failed to read Excel file: ${translateBackendMessage(m[1]) ?? m[1].trim()}`,
  },
  {
    pattern: /^status user berhasil diubah menjadi\s+(.+?)\.?$/i,
    translate: (m) => `User status updated to ${m[1].trim()}`,
  },
  {
    pattern: /^otp telah dikirim ke\s+(\S+?)(?:\.\s*|$)/i,
    translate: (m) => `OTP has been sent to ${m[1].replace(/\.$/, '')}`,
  },
  {
    pattern: /^ukuran file maksimal\s+(\d+)\s*mb\.?$/i,
    translate: (m) => `File size must not exceed ${m[1]} MB`,
  },
  {
    pattern: /^ekstensi file tidak diizinkan\.\s*gunakan:\s*(.+?)\.?$/i,
    translate: (m) => `File extension is not allowed. Allowed types: ${m[1].trim()}`,
  },
  {
    pattern: /^role tidak valid\.\s*pilih:\s*(.+)$/i,
    translate: (m) => `Invalid role. Choose from: ${m[1].trim()}`,
  },
  {
    pattern: /^status tidak valid\.\s*pilih:\s*(.+)$/i,
    translate: (m) => `Invalid status. Choose from: ${m[1].trim()}`,
  },
  {
    pattern: /^status tidak valid\.\s*gunakan\s+(.+?)\.?$/i,
    translate: (m) => `Invalid status. Use ${m[1].replace(/\batau\b/gi, 'or').trim()}`,
  },
  {
    pattern: /^timezone tidak valid\.\s*pilih:\s*(.+)$/i,
    translate: (m) => `Invalid timezone. Choose from: ${m[1].trim()}`,
  },
  {
    pattern: /^(.+?)\s+wajib (?:diisi|dipilih)\.?$/i,
    translate: (m) => `${normalizeFieldLabel(m[1])} is required`,
  },
  {
    pattern: /^(.+?)\s+harus antara\s+(\d+)\s*(?:-|sampai|hingga)\s*(\d+)/i,
    translate: (m) => `${normalizeFieldLabel(m[1])} must be between ${m[2]} and ${m[3]}`,
  },
  {
    pattern: /^(.+?)\s+harus lebih dari\s+(\d+)\.?$/i,
    translate: (m) => `${normalizeFieldLabel(m[1])} must be greater than ${m[2]}`,
  },
];

export function translateBackendMessage(msg?: string): string | undefined {
  if (!msg || typeof msg !== 'string') return msg;
  const trimmed = msg.trim();
  const clean = trimmed.toLowerCase();

  if (Object.prototype.hasOwnProperty.call(EXACT_AND_SUBSTRING_MAP, clean)) {
    return EXACT_AND_SUBSTRING_MAP[clean];
  }

  for (const rule of REGEX_MESSAGE_RULES) {
    const match = trimmed.match(rule.pattern);
    if (match) {
      return rule.translate(match);
    }
  }

  for (const [indo, eng] of SORTED_MESSAGE_ENTRIES) {
    if (clean.includes(indo)) {
      return eng;
    }
  }

  return msg;
}

const ADMIN_LOG_VERBS: Record<string, string> = {
  menambahkan: 'Added',
  mengubah: 'Updated',
  mengaktifkan: 'Activated',
  menonaktifkan: 'Deactivated',
  menghapus: 'Deleted',
};

export function extractActivityActorName(description?: string | null): string | null {
  if (!description || typeof description !== 'string') return null;
  const match = description.trim().match(/.*\b(?:oleh|by)\s+(.+)$/i);
  return match && match[1] ? match[1].trim() : null;
}

export function translateActivityDescription(description?: string | null): string {
  if (!description || typeof description !== 'string') return '';
  const trimmed = description.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'memverifikasi capa sebagai efektif') {
    return 'Verified CAPA as effective';
  }
  if (lower === 'memverifikasi capa sebagai tidak efektif') {
    return 'Verified CAPA as ineffective';
  }
  if (lower === 'capa baru dibuat') {
    return 'CAPA created';
  }
  if (lower === 'capa sudah ditutup') {
    return 'CAPA closed';
  }

  const reportedByMatch = trimmed.match(/^melaporkan finding:\s*(.+)\s+oleh\s+(.+)$/i);
  if (reportedByMatch) {
    return `Reported finding: ${reportedByMatch[1].trim()} by ${reportedByMatch[2].trim()}`;
  }

  const reportedMatch = trimmed.match(/^melaporkan finding:\s*(.+)$/i);
  if (reportedMatch) {
    return `Reported finding: ${reportedMatch[1].trim()}`;
  }

  const completedMatch = trimmed.match(/^menyelesaikan audit:\s*(.+)$/i);
  if (completedMatch) {
    return `Completed audit: ${completedMatch[1].trim()}`;
  }

  const adminActionMatch = trimmed.match(
    /^(menambahkan|mengubah|mengaktifkan|menonaktifkan|menghapus)\s+(.+)$/i
  );
  if (adminActionMatch) {
    const verb = ADMIN_LOG_VERBS[adminActionMatch[1].toLowerCase()] ?? adminActionMatch[1];
    return `${verb} ${adminActionMatch[2].trim()}`;
  }

  // Handle "<ActionDescription> oleh <ActorName>" emitted by AdminDashboardController
  const genericActorMatch = trimmed.match(/^(.+?)\s+oleh\s+(.+)$/i);
  if (genericActorMatch) {
    const actionPart = translateActivityDescription(genericActorMatch[1].trim());
    return `${actionPart} by ${genericActorMatch[2].trim()}`;
  }

  return trimmed;
}

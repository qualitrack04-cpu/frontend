import { InFlightRequests } from './in_flight_requests';
import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

const primaryUrl = import.meta.env.VITE_API_BASE_URL_PRIORITAS;
const secondaryUrl = import.meta.env.VITE_API_BASE_URL_SECOND;
const defaultUrl = import.meta.env.VITE_API_BASE_URL || '/api';

const activeBaseURL = primaryUrl || secondaryUrl || defaultUrl;

const axios_instance = axios.create({
  baseURL: activeBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let hasSwitchedToSecondary = false;

const referenceRequests = new InFlightRequests<unknown>();

export function getReferenceData<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  if (signal) {
    return axios_instance.get<T>(url, { signal })
      .then(response => response.data);
  }

  const token = localStorage.getItem('token');
  const baseURL = axios_instance.defaults.baseURL;

  const key = JSON.stringify([token, baseURL, url]);

  return referenceRequests.run(key, async () => {
    if (localStorage.getItem('token') !== token) {
      throw new axios.CanceledError('Session changed');
    }

    const response = await axios_instance.get<T>(url, { baseURL });

    if (localStorage.getItem('token') !== token) {
      throw new axios.CanceledError('Session changed');
    }

    return response.data;
  }).then(data => structuredClone(data) as T);
}


type RetryConfig = InternalAxiosRequestConfig & {
  _retriedSecondary?: boolean;
  _sessionToken?: string | null;
  _cacheBusted?: boolean;
};

axios_instance.interceptors.request.use((config) => {
  const requestConfig = config as RetryConfig;

  const method = config.method?.toLowerCase();
  if (method !== 'get' && method !== 'head') {
    referenceRequests.clear();
  }

  const token = localStorage.getItem('token');

  if (requestConfig._sessionToken === undefined) {
    requestConfig._sessionToken = token;
  }

  if (requestConfig._sessionToken !== token) {
    throw new axios.CanceledError('Session changed');
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Cegah browser disk/memory cache pada GET request di SPA
  // agar setiap refetch data selalu mendapatkan kondisi terkini dari backend
  if (config.method?.toLowerCase() === 'get') {
    config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    config.headers['Pragma'] = 'no-cache';
    config.headers['Expires'] = '0';

    // Tambahkan timestamp query parameter agar URL unik dan browser tidak pernah menyajikan dari cache
    if (!requestConfig._cacheBusted) {
      const separator = config.url?.includes('?') ? '&' : '?';
      config.url = `${config.url}${separator}_t=${Date.now()}`;
      requestConfig._cacheBusted = true;
    }
  }

  return config;
});

const INDO_ERROR_MAP: Record<string, string> = {
  // Department errors
  'department dengan nama atau kode yang sama sudah ada': 'A department with the same name or code already exists',
  'a department with the same name or code already exists': 'A department with the same name or code already exists',
  'department tidak ditemukan atau tidak aktif': 'Department not found or inactive',
  'department tidak ditemukan': 'Department not found',
  'department berhasil dihapus': 'Department deleted successfully',
  // Auth errors
  'email atau password salah': 'Invalid email or password',
  'email atau password salah.': 'Invalid email or password',
  'invalid email or password': 'Invalid email or password',
  'email sudah terdaftar tapi belum diverifikasi': 'Email is already registered but not verified yet. A new OTP has been sent.',
  'email sudah terdaftar': 'Email is already registered',
  'email sudah diverifikasi': 'Email is already verified',
  'email belum diverifikasi': 'Email has not been verified yet',
  'email sudah dipakai user lain': 'Email is already used by another user',
  'email sudah digunakan oleh akun lain': 'Email is already used by another account',
  'email berhasil diperbarui': 'Email updated successfully',
  'cek inbox email kamu': 'Please check your inbox.',
  'user tidak ditemukan': 'User not found',
  'email tidak ditemukan': 'Email not found',
  'tidak dapat mengubah role user': 'Cannot change the role of this user',
  // OTP errors
  'kode otp salah atau kadaluarsa': 'Invalid or expired OTP code',
  'kode otp tidak valid atau sudah kadaluarsa': 'Invalid or expired OTP code',
  'kode otp telah dikirim': 'OTP code has been sent',
  'kode otp baru telah dikirim': 'A new OTP code has been sent',
  'otp tidak valid': 'Invalid OTP code',
  'otp sudah kadaluarsa': 'OTP has expired, please request a new OTP',
  'otp belum di-request': 'OTP has not been requested',
  // Password errors
  'password minimal 6 karakter': 'Password must be at least 6 characters',
  'password dan konfirmasi password tidak sama': 'Password and confirmation password do not match',
  'password dan konfirmasi password tidak cocok': 'Password and confirmation password do not match',
  'password dan password verification tidak sama': 'Password and confirmation password do not match',
  'password berhasil diubah': 'Password updated successfully',
  'password berhasil direset': 'Password reset successfully, please sign in',
  'password wajib diisi': 'Password is required',
  // Reset token
  'reset token tidak valid': 'Invalid reset token',
  'reset token tidak valid atau sudah kadaluarsa': 'Invalid or expired reset token',
  'reset token sudah kadaluarsa': 'Reset token has expired',
  // ISO Standard errors
  'iso standard tidak ditemukan atau tidak aktif': 'ISO Standard not found or inactive',
  'iso standard tidak ditemukan': 'ISO Standard not found',
  'kode iso sudah digunakan': 'ISO Code is already in use',
  // SPC Unit errors
  'spc unit tidak ditemukan': 'SPC Unit not found',
  'symbol unit sudah digunakan': 'Unit symbol is already in use',
  // Role / status errors
  'role tidak valid': 'Invalid role',
  'role wajib diisi': 'Role is required',
  'status tidak valid': 'Invalid status',
  'status tidak valid. pilih:': 'Invalid status. Choose from:',
  'role tidak valid. pilih:': 'Invalid role. Choose from:',
  // Validation errors
  'nama wajib diisi': 'Name is required',
  'email wajib diisi': 'Email is required',
  'format email tidak valid': 'Invalid email format',
  'format tanggal tidak valid': 'Invalid date format',
  'timezone tidak valid': 'Invalid timezone',
  'gagal menghapus item': 'Failed to delete item',
  // Registration / auth success
  'registrasi berhasil': 'Registration successful! Check your email for verification code.',
  'logout berhasil': 'Logged out successfully',
  // Profile
  'foto profil berhasil di upload': 'Profile photo uploaded successfully',
  'foto profil berhasil dihapus': 'Profile photo deleted successfully',
  'profil berhasil diupdate': 'Profile updated successfully',
  'tidak ada permintaan ganti email yang aktif': 'No active email change request',
  // Checklist template
  'checklist template tidak ditemukan': 'Checklist template not found',
  'checklist template berhasil dibuat': 'Checklist template created successfully',
  'checklist template berhasil dihapus': 'Checklist template deleted successfully',
  // CAPA Status (System Config)
  'status capa dengan nama yang sama sudah ada': 'A CAPA status with the same name already exists',
  'status capa tidak ditemukan': 'CAPA status not found',
  'status capa tidak dapat dihapus karena masih digunakan': 'CAPA status cannot be deleted because it is still in use',
  'order index sudah digunakan oleh status lain': 'Order index is already used by another status',
  // Finding Category (System Config)
  'kategori finding dengan nama yang sama sudah ada': 'A finding category with the same name already exists',
  'kategori finding tidak ditemukan': 'Finding category not found',
  'kategori finding tidak dapat dihapus karena masih digunakan oleh finding': 'Finding category cannot be deleted because it is still used by existing findings',
  // Finding errors (from FindingController.cs backend)
  'category tidak valid atau tidak aktif': 'Invalid or inactive finding category',
  'finding tidak ditemukan': 'Finding not found',
  // CAPA errors (from CapaController.cs backend)
  'capa tidak ditemukan': 'CAPA not found',
  'pic tidak ditemukan berdasarkan nama': 'PIC user not found by name',
  'user yang ditugaskan tidak valid atau tidak aktif': 'Assigned user is invalid or inactive',
  'status closed tidak ditemukan': 'Closed status configuration not found',
  "status 'open' tidak ditemukan": "Open status configuration not found",
  // Audit & Schedule errors (from AuditPlanController.cs backend)
  'session tidak ditemukan': 'Audit session not found',
  'schedule yang sudah memiliki sesi audit tidak bisa dihapus': 'Schedules with existing audit sessions cannot be deleted.',
  'jadwal (clause:': 'Schedule cannot be modified because the audit is already completed.',
  'tidak dapat diubah karena audit sudah selesai': 'Cannot be modified because the audit is already completed.',
  'scheduleddate untuk clause': 'Scheduled date is required.',
  'auditor dengan nama': 'Auditor not found',
  'audit plan tidak ditemukan': 'Audit plan not found',
  'audit plan berhasil dibuat': 'Audit plan created successfully',
  'audit plan berhasil diupdate': 'Audit plan updated successfully',
  'audit plan berhasil dihapus': 'Audit plan deleted successfully',
  'akun tidak aktif. hubungi administrator': 'Account is inactive. Please contact your administrator',
  // Upload errors (from UploadController.cs & FileValidationService.cs backend)
  'response tidak ditemukan': 'Audit response record not found',
  'upload evidence hanya untuk jawaban pass': 'Evidence upload is only available for PASS responses',
  'file tidak boleh kosong': 'File cannot be empty',
  'ukuran file maksimal 10 mb': 'File size must not exceed 10 MB',
  'ukuran file melebihi batas maksimal': 'File size exceeds maximum allowed limit',
  'ekstensi file tidak diizinkan': 'File extension is not allowed. Allowed types: .jpg, .jpeg, .png, .pdf',
  'file tidak sesuai dengan tipe yang dideklarasikan': 'File content does not match allowed types',
  'tipe file tidak sesuai dengan kontennya': 'File content does not match allowed types',
  'gagal menyimpan file': 'Failed to save file',
  'file evidence berhasil di-upload': 'Evidence file uploaded successfully',
  // Department logo & color
  'format warna tidak valid': 'Invalid color format. Use HEX format, e.g. #2563EB',
  'ukuran file maksimal 5 mb': 'File size must not exceed 5 MB',
  'file harus berupa gambar (jpg/png/jpeg)': 'File must be an image (jpg/png/jpeg)',
  'ekstensi file tidak valid': 'Invalid file extension',
  'tidak ada logo yang bisa dihapus': 'No logo to delete',
  // User Management Admin errors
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
  // ISO & SPC
  'nama unit sudah digunakan': 'Unit name is already in use',
  'iso standard berhasil diupdate': 'ISO Standard updated successfully',
  'spc unit berhasil diupdate': 'SPC Unit updated successfully',
  'file harus berformat .xlsx atau .xls': 'File must be in .xlsx or .xls format',
  'lsl harus lebih kecil dari usl': 'LSL must be less than USL',
  'productname wajib diisi': 'Product name is required',
  'data minimal 2 nilai untuk analisis spc': 'At least 2 data values are required for SPC analysis',
  'analisis spc tidak ditemukan': 'SPC analysis not found',
  'format id tidak valid': 'Invalid ID format',
  // Audit session & responses
  'sesi audit tidak ditemukan': 'Audit session not found',
  'audit session tidak ditemukan': 'Audit session not found',
  'checklist item tidak ditemukan': 'Checklist item not found',
  'checklist item tidak sesuai dengan audit session': 'Checklist item does not belong to this audit session',
  'clauseref pada checklist item belum diisi': 'Clause reference on the checklist item is not configured yet',
  'session sudah selesai, jawaban tidak bisa diubah': 'Audit session is already completed, responses cannot be modified.',
  'jawaban berhasil disimpan': 'Response saved successfully',
  'tidak ada foto profil yang bisa dihapus': 'No profile photo to delete',
};

function translateIndoMessage(msg?: string): string | undefined {
  if (!msg || typeof msg !== 'string') return msg;
  const clean = msg.trim().toLowerCase();
  for (const [indo, eng] of Object.entries(INDO_ERROR_MAP)) {
    if (clean === indo || clean.includes(indo)) {
      return eng;
    }
  }
  return msg;
}

axios_instance.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    if (method !== 'get' && method !== 'head') {
      referenceRequests.clear();
    }

    if (response.data && typeof response.data === 'object' && typeof (response.data as any).message === 'string') {
      (response.data as any).message = translateIndoMessage((response.data as any).message) || (response.data as any).message;
    }
    return response;
  },
  async (error: AxiosError) => {
    const failedMethod = error.config?.method?.toLowerCase();
    if (failedMethod && failedMethod !== 'get' && failedMethod !== 'head') {
      referenceRequests.clear();
    }

    if (error.response?.data && typeof error.response.data === 'object') {
      const data = error.response.data as Record<string, any>;
      if (typeof data.message === 'string') {
        data.message = translateIndoMessage(data.message) || data.message;
      }
      if (typeof data.title === 'string') {
        data.title = translateIndoMessage(data.title) || data.title;
      }
      if (typeof data.detail === 'string') {
        data.detail = translateIndoMessage(data.detail) || data.detail;
      }
      if (data.errors && typeof data.errors === 'object') {
        for (const key of Object.keys(data.errors)) {
          if (Array.isArray(data.errors[key])) {
            data.errors[key] = data.errors[key].map((m: any) =>
              typeof m === 'string' ? translateIndoMessage(m) || m : m
            );
          }
        }
      }
    }
    const config = error.config as RetryConfig | undefined;

    if (axios.isCancel(error) || config?.signal?.aborted) {
      return Promise.reject(error);
    }

    const method = config?.method?.toLowerCase();
    const isReadRequest = method === 'get' || method === 'head';

    const sameSession =
      config !== undefined &&
      config._sessionToken === localStorage.getItem('token');

    // If request to primary API completely failed due to network error and secondary API exists, auto retry with secondary
    if (
      !hasSwitchedToSecondary &&
      secondaryUrl &&
      config &&
      isReadRequest &&
      sameSession &&
      !config._retriedSecondary &&
      config.baseURL !== secondaryUrl &&
      !error.response &&
      error.code === 'ERR_NETWORK'
    ) {
      config._retriedSecondary = true;
      hasSwitchedToSecondary = true;
      axios_instance.defaults.baseURL = secondaryUrl;
      config.baseURL = secondaryUrl;
      return axios_instance.request(config);
    }

    const status = error.response?.status;
    const url = error.config?.url ?? '';

    const isAuthAttempt =
      url.includes('/login') || url.includes('/forgot-password');

    if (status === 401 && !isAuthAttempt && sameSession) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('fullName');
      window.dispatchEvent(new Event('qualitrack:session-changed'));

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default axios_instance;
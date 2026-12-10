# Kontribusi Frontend untuk System Architecture (Dokumen 02) — QualiTrack

| Atribut | Detail |
|---|---|
| **Dokumen Induk** | 02 / System Architecture Documentation *(PIC: Frontend, Backend, Mobile — Format Markdown/PDF)* |
| **Bagian** | Arsitektur Client Web (Frontend React + Vite) |
| **PIC Bagian Ini** | Frontend Developer (Habib) |
| **Versi / Tanggal** | `1.2.0` — `2026-12-06` |

> Dokumen ini menjelaskan komponen, alur data, komunikasi REST API, autentikasi, serta keputusan arsitektur di sisi **Frontend Web** untuk digabungkan dengan dokumentasi arsitektur **Backend** dan **Mobile**.

---

## 1. Architecture Overview (Frontend Web)

**QualiTrack Web Frontend** dibangun sebagai **Single Page Application (SPA)** berbasis **React 19 + TypeScript + Vite 8** menggunakan struktur **Feature-Based Modular Architecture** dengan *route-based code splitting* (`React.lazy`). Aplikasi berkomunikasi dengan Backend API melalui HTTPS/HTTP REST lewat Axios terpusat (`axios_instance.ts`) dan `api_config.ts` (`VITE_API_BASE_URL || '/api'`) dengan mekanisme *Bearer JWT authentication*, anti-cache pada GET (`_cacheBusted`), *in-flight deduplication* (`InFlightRequests`), serta translasi pesan terpusat (`backend_text.ts`).

---

## 2. Technology Stack (Frontend)

- **UI Framework:** React `19.2.8` + TypeScript `~6.0.2`
- **Build & Dev Server:** Vite `^8.2.2` (dengan proxy `/api` & `/uploads` ke `http://localhost:5146` saat development)
- **Routing:** `react-router-dom` `^7.18.2` (`createBrowserRouter`)
- **HTTP & Serialization:** `axios` `^1.20.0`
- **Styling & Icons:** Tailwind CSS `^4.3.3` + PostCSS + `lucide-react` `^1.42.0`
- **Charts:** `recharts` `^3.10.1`
- **Static Quality Check & Testing:** `oxlint` `^1.79.0`, `tsc -b`, dan Node.js built-in Test Runner (`node --experimental-strip-types --test`, 6 file suite / 35 tests)

---

## 3. High-Level Architecture (Posisi Web FE dalam Sistem)

```mermaid
flowchart LR
    User["Pengguna Web (Admin / QM / Auditor Internal)"] --> Browser["Browser Desktop / Tablet"]
    Browser --> SPA["QualiTrack Web SPA (React 19 + React.lazy + Router)"]
    SPA --> RoleCtx["RoleProvider (use_role, role_session) & LocalStorage"]
    SPA --> Axios["Axios Client (Bearer JWT + _cacheBusted + InFlightRequests + backend_text.ts)"]
    Axios -->|"VITE_API_BASE_URL (default /api proxy :5146)"| BE["QualiTrack Backend API (.NET)"]
    BE --> DB["Database Server"]
    BE --> Storage["File / PDF Storage (/uploads, S3 Presigned & SHA-256 PDF Cache)"]
```

---

## 4. System Components (Lapisan Internal Frontend)

| Lapisan | Direktori | Tanggung Jawab |
|---|---|---|
| **Routing & Lazy Loading** | `src/routes/router.tsx`, `src/routes/lazy_pages.tsx`, `src/shared/components/*route.tsx` | Pemetaan URL ke halaman lazy-loaded (`React.lazy` + `<Suspense>`), proteksi login (`ProtectedRoute`), pembatasan halaman tamu (`PublicOnlyRoute`), dan kontrol akses role (`RoleRoute`). |
| **Layout Shell** | `src/shared/components/layout/` | Kerangka tetap (`AppLayout`, `Header`, `Sidebar`) dengan menu adaptif untuk `Admin` vs Non-Admin. |
| **Context & Session Sync** | `src/shared/context/` (`role_context.tsx`, `role_context_value.ts`, `role_session.ts`, `use_role.ts`) | Sinkronisasi `token`/`role`/`fullName`, pemantauan perubahan role server (`GET /profile`), dan event internal `qualitrack:session-changed`. |
| **API Gateway Layer** | `src/shared/api/` (`api_config.ts`, `axios_instance.ts`, `in_flight_requests.ts`, `pagination.ts`), `src/features/*/api/` | Resolusi URL `API_BASE_URL`, request/response interceptors, deduplikasi GET referensi (`InFlightRequests`), parser pagination, dan fungsi pemanggil endpoint per domain. |
| **Shared & Domain Hooks** | `src/shared/hooks/` (`use_async_resource.ts`, `use_fetch.ts`, `use_department_colors.ts`), `src/features/*/hooks/` | Lifecycle fetch asinkron (`useAsyncResource` / `useFetch`), state filter/pagination, kalkulasi kalender audit, serta pemuat evidence report paralel terbatas (`report_evidence.ts`). |
| **Shared Utilities** | `src/shared/utils/` | Translasi pesan & log Backend (`backend_text.ts`), utilitas tanggal UTC (`date_utils.ts`), URL berkas (`file_url.ts`), validasi password (`password_policy.ts`), dan helper role (`role.ts`). |

---

## 5. Communication Protocol & Data Flow

1. **Resolusi Endpoint API (`api_config.ts`):**
   - Aplikasi membaca konfigurasi tunggal `VITE_API_BASE_URL || '/api'` dari `src/shared/api/api_config.ts` sehingga resolusi endpoint konsisten antara `axios_instance.ts` dan `file_url.ts`.
2. **Alur Request, Anti-Cache & Deduplikasi:**
   - Setiap request menyisipkan header `Authorization: Bearer <token>` bila tersedia di `localStorage` dan menandai token sesi (`_sessionToken`) agar respons `401` sesi lama tidak membatalkan sesi baru.
   - Untuk method `GET`, frontend menambahkan header `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0`, serta query `_cacheBusted` agar perubahan status di backend langsung terlihat saat refetch.
   - Panggilan data referensi bersama memakai `InFlightRequests` (`getReferenceData`) untuk menghindari duplikasi request identik secara bersamaan (dan otomatis di-invalidate oleh mutasi atau pembatalan).
3. **Alur Unggah Berkas (`multipart/form-data`):**
   - Upload evidence checklist (`Pass`), foto/PDF finding (`Fail`), foto profil, logo departemen, dan file Excel SPC mengirimkan `FormData` dengan override header `'Content-Type': undefined`.
4. **Resolusi URL Aset & Foto (`file_url.ts`):**
   - Path relatif (`/uploads/...`) digabungkan dengan origin dari `API_BASE_URL` (tanpa sufiks `/api`), atau dipertahankan sebagai relative path `/uploads/...` bila `API_BASE_URL` bernilai `'/api'` (agar berjalan mulus lewat proxy `/uploads` Vite saat dev lokal maupun reverse proxy same-origin di production).

---

## 6. Authentication & Session Sequence Diagram

```mermaid
sequenceDiagram
    participant U as "User (Browser)"
    participant P as "SignInPage & useAuth"
    participant RC as "RoleProvider & localStorage"
    participant API as "Axios & Backend API"

    U->>P: Submit email & password
    P->>API: POST /auth/login
    API-->>P: 200 OK - token, role, fullName
    alt role === Auditee
        P-->>U: Tolak login (Auditee hanya di Mobile)
    else Role Web Valid (Admin / QM / AuditorInternal)
        P->>RC: saveSession() + syncSession(role)
        RC->>U: Navigate ke /dashboard
    end
    Note over RC,API: Saat mount / window fokus (throttle 60s)
    RC->>API: GET /profile (Bearer JWT)
    alt profile.role != sessionRole
        RC->>RC: clearSession()
        RC-->>U: Redirect /login?reason=role-changed
    else 401 Unauthorized pada request terproteksi
        API-->>RC: 401 Interceptor clear token + role
        RC-->>U: Redirect /login
    end
```

---

## 7. Security Architecture (Sisi Frontend)

- **Zero Secrets in Bundle:** Variabel konfigurasi `VITE_*` hanya menyimpan alamat base URL API; aplikasi tidak pernah menyimpan secret key atau kredensial backend di kode klien.
- **Role-Based Route Guarding:** `RoleRoute` memblokir akses URL admin (`/users`, `/iso-standards`, `/departments`, `/templates`, `/spc-units`, `/recent-changes`, `/users-activity`, `/settings`) dari role non-Admin di sisi UI *(otorisasi tetap wajib divalidasi oleh Backend pada setiap endpoint)*.
- **Password Policy Konsisten (`password_policy.ts`):** Minimal 8 karakter dengan huruf besar, huruf kecil, angka, dan karakter spesial.
- **Audit Role Stale Protection:** Jika Admin mengubah role pengguna saat pengguna tersebut sedang login, `RoleProvider` memaksa sesi diperbarui via login ulang agar klaim JWT tidak kedaluwarsa secara izin.

---

## 8. Architecture Decision Records (ADR — Frontend)

| Topik | Keputusan | Alasan |
|---|---|---|
| **Struktur Modul** | Feature-based folders (`src/features/<domain>`) + `src/shared/` | Memudahkan pemisahan tanggung jawab tim per modul bisnis dan mengurangi ketergantungan silang antar-fitur. |
| **Global State** | React Context ringan (`RoleContext`) + Custom Event (`qualitrack:session-changed`) tanpa Redux | Skala global state hanya berfokus pada sesi/role dan konfigurasi tanggal; mengurangi boilerplate dan ukuran kode dibanding Redux. |
| **Sinkronisasi Master & Filter** | Mengambil departemen, kategori finding, status CAPA, dan unit SPC langsung dari API Backend + cache fallback lokal | Menghindari ketidaksesuaian warna/label antara Web, Mobile, dan konfigurasi dinamis Admin di Backend. |
| **Formatter Tanggal & Lokalisasi API Terpusat** | Utilitas `shared/utils/date_utils.ts` dan `shared/utils/backend_text.ts` | Mencegah pergeseran hari UTC vs lokal, menyatukan format tanggal (`27 Aug 2026`), serta memetakan pesan error/log aktivitas Backend ke English di satu titik terpusat. |
| **Route-Based Code Splitting** | Pemisahan halaman melalui `src/routes/lazy_pages.tsx` (`React.lazy` + `<Suspense>`) | Memecah bundle produksi sehingga tidak ada satu pun JS chunk di atas `500 kB` (initial entry `index` `306.06 kB`, `CartesianChart` `340.35 kB`). |

---

## 9. Scalability & Limitations (Frontend)

- **Strategi Pagination Server-Side & Kalender Penuh (`pagination.ts`):** Daftar operasional utama — yaitu `Audits` (tab `All Audits`/`Priority`/`Overdue` via `?operational=true`), `Findings` (`?operational=true`), `CAPA` (`?operational=true`), `SPC History` (`10`/halaman), `ISO Standards`, `SPC Units`, `Departments` (tabel), dan `AuditReport` Dashboard (`8` kartu/halaman) — sudah memakai pagination terstruktur. Sementara itu, `Users`, `Checklist Templates`, dan titik kalender bulanan penuh pada `AuditsPage` (maupun filter tanggal spesifik pada kalender) memakai `getAllPages()` (`pageSize = 100` dengan deduplikasi `id`) sesuai kebutuhan agregasi kalender & filter lokal.
- **Ukuran Production Bundle Teroptimasi:** Dengan `React.lazy()` pada seluruh route di `lazy_pages.tsx`, `vite build` menghasilkan `2638 modules` tanpa chunk `> 500 kB` (chunk terbesar `CartesianChart` sebesar `340.35 kB` / `gzip: 99.10 kB`, dan `index` `306.06 kB` / `gzip: 96.70 kB`).
- **Data Audit Trail Admin:** Sumber data `/recent-changes` dan `/users-activity` bergantung pada payload `/admin/dashboard` dari Backend.

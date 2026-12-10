# Frontend Technical Documentation — QualiTrack Web

| Atribut | Detail |
|---|---|
| **Nama Proyek** | QualiTrack — Quality Management System (QMS) Web Platform |
| **Dokumen** | 04 / Frontend Technical Documentation |
| **PIC Penyusun** | Frontend Developer (Habib) |
| **Target Pembaca** | Web / Frontend Developer & Tim Pengembang |
| **Versi Dokumen** | `1.2.0` |
| **Tanggal Pembaruan** | `2026-12-06` |
| **Format & Penyimpanan** | Markdown (`.md`) — Repository GitHub (`frontend/docs/`) |

---

## Riwayat Revisi

| Versi | Tanggal | Penyusun | Ringkasan Perubahan |
|---|---|---|---|
| `1.0.0` | `2026-12-02` | Habib (PIC Frontend) | Penyusunan awal dokumentasi teknis Frontend Web sesuai implementasi final React + TypeScript + Vite di branch `develop`. |
| `1.1.0` | `2026-12-04`–`2026-12-06` | Habib (PIC Frontend) | Penyelarasan lanjutan FE dengan BE (`2c81281` ClauseRef preservation, `511890e`/`189f4c0` mode `operational=true` pada CAPA & Findings, error mapping) & Mobile (`getAllPages` bertahap `pageSize=100`, `3ac376d` prioritas template `itemCount > 0`, `c7d089a` lock modal `AuditSummaryModal`, validasi/konversi foto PNG/JPEG, `use_audit_plans.ts` sorting parity, `FindingDetailPage`/`FindingFormPage` Category & ClauseRef, `EditChecklistPage` FK IDs, `SystemConfigurationPage` dinamis + error delete `409`, relative `/uploads` di `file_url.ts`, lokalisasi UI English, & pembersihan 11 skrip bantu lama). |
| `1.2.0` | `2026-12-06` | Habib (PIC Frontend) | Konsolidasi konfigurasi tunggal `VITE_API_BASE_URL` di `api_config.ts` (`7c8367f`), lokalisasi error/aktivitas terpusat di `backend_text.ts` (`c3992f9`), pemecahan `role_context` (`use_role.ts`, `role_session.ts`, `role_context_value.ts`), penambahan `useAsyncResource` & `InFlightRequests` (`4f7ef61`), code splitting seluruh route lewat `lazy_pages.tsx` (`React.lazy`, nol chunk `> 500 kB`), *server-side operational pagination* di `Audits`/`Findings`/`CAPA` & pagination `8`/halaman `AuditReport`, tombol *Add Finding Evidence* + pratinjau evidence inline Pass/Fail (`report_evidence.ts`) di checklist & *Report Preview*, penutupan seluruh warning `oxlint` (`0 warnings`), serta 35 unit/module test (`tests/*.test.mjs`) selaras BE `71d107f` dan Mobile `2c1767a`. |

---

## Daftar Isi

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Requirements](#3-system-requirements)
4. [Installation & Setup](#4-installation--setup)
5. [Environment Configuration](#5-environment-configuration)
6. [Project Structure](#6-project-structure)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Routing](#8-routing)
9. [Component Documentation](#9-component-documentation)
10. [State Management](#10-state-management)
11. [API Integration](#11-api-integration)
12. [Authentication Handling](#12-authentication-handling)
13. [Feature Implementation](#13-feature-implementation)
14. [Error Handling](#14-error-handling)
15. [Coding Standards](#15-coding-standards)
16. [Build Instructions](#16-build-instructions)
17. [Troubleshooting](#17-troubleshooting)
18. [Dependencies](#18-dependencies)

---

## 1. Project Overview

**QualiTrack Web** adalah antarmuka berbasis web (*Single Page Application*) untuk sistem manajemen mutu (**Quality Management System / QMS**). Aplikasi ini memfasilitasi dua kelompok utama pengguna di platform web:

- **Role Operasional:** **Quality Manager** dan **Auditor Internal** — mengelola perencanaan audit (*Audit Plan*), kalender jadwal audit bulanan, eksekusi *Audit Checklist*, pelaporan *Findings* (temuan audit beserta bukti foto), pengelolaan *CAPA* (*Corrective and Preventive Action*), pratinjau & ekspor laporan audit PDF, serta analisis *Statistical Process Control* (**SPC Analysis**).
- **Role Administrasi:** **Admin** — mengelola master data dan pengawasan sistem (*Users Management*, *ISO Standards Management*, *Departments Management*, *Checklist Template Management*, *SPC Unit Management*, *System Configuration*, *Recent Changes*, serta *Users' Activity & User Overview*).

Role **Auditee** secara eksplisit dibatasi hanya pada aplikasi **Mobile** dan tidak diizinkan masuk ke platform Web.

---

## 2. Technology Stack

| Kategori | Teknologi | Versi (`package.json`) | Peran Utama |
|---|---|---|---|
| **UI Library** | React & React DOM | `^19.2.8` | Pembangun antarmuka berbasis komponen & hook |
| **Bahasa** | TypeScript | `~6.0.2` | Type-safety statis di seluruh fitur & layer API |
| **Build Tool / Bundler** | Vite | `^8.2.2` | Dev server HMR, proxy API lokal, dan production bundle |
| **Routing** | React Router DOM | `^7.18.2` | Routing SPA berbasis `createBrowserRouter`, `React.lazy()`, dan route guards |
| **Styling** | Tailwind CSS + `@tailwindcss/postcss` | `^4.3.3` | Utility-first styling, layout responsif, ditambah CSS khusus Landing Page |
| **HTTP Client** | Axios | `^1.20.0` | Komunikasi REST API, JWT bearer injection, `_cacheBusted`, & `InFlightRequests` |
| **Visualisasi Data** | Recharts | `^3.10.1` | Grafik *AreaChart* Quality Trend & *LineChart* Control Chart SPC |
| **Ikon UI** | Lucide React | `^1.42.0` | Set ikon vektor konsisten di sidebar, dashboard, modal, & form |
| **Linter** | Oxlint | `^1.79.0` | Pemeriksaan kualitas kode & aturan React Hooks (`0 warnings, 0 errors`) |
| **Testing** | Node.js Built-in Test Runner | Node `--test` | Pengujian unit/modul otomatis dengan `--experimental-strip-types` (`35/35` pass) |

---

## 3. System Requirements

### Lingkungan Pengembangan (Developer)
- **Node.js:** Versi LTS terbaru yang kompatibel dengan Vite 8 & TypeScript 6 (disarankan Node.js `>= 20.x` atau `22.x`).
- **Package Manager:** `npm` (bawaan Node.js; `package-lock.json` tersedia di `frontend/`).
- **Backend API Server:** Backend QualiTrack (.NET / ASP.NET Core) berjalan di `http://localhost:5146` untuk pengembangan lokal (sesuai konfigurasi proxy di `vite.config.ts`) atau tersedia URL staging/production.
- **Git:** Untuk kontrol versi pada branch `develop` / `main`.

### Lingkungan Pengguna (Browser)
- Browser desktop/tablet modern dengan dukungan ES Modules, CSS Grid/Flexbox, `localStorage`, dan SVG (Google Chrome, Microsoft Edge, Mozilla Firefox, atau Safari versi terbaru).
- Resolusi minimum yang direkomendasikan: desktop/tablet (tampilan responsif hingga mobile web dengan sidebar drawer).

---

## 4. Installation & Setup

1. **Clone repository frontend**
   ```bash
   git clone https://github.com/qualitrack04-cpu/frontend.git
   cd frontend
   ```
   *(Jika berada pada monorepo workspace lokal, masuk ke direktori `frontend/`.)*

2. **Instalasi dependensi**
   ```bash
   npm install
   ```

3. **Siapkan variabel lingkungan**
   Buat file `.env` di folder `frontend/` (lihat [Bagian 5](#5-environment-configuration) untuk daftar variabel tanpa nilai rahasia).

4. **Jalankan server pengembangan (HMR)**
   ```bash
   npm run dev
   ```
   Vite akan berjalan secara default di `http://localhost:5173`. Request ke `/api` dan `/uploads` akan diteruskan otomatis oleh proxy Vite ke `http://localhost:5146` bila tidak memakai URL API eksternal.

5. **Jalankan linter**
   ```bash
   npm run lint
   ```

---

## 5. Environment Configuration

Seluruh variabel environment frontend dibaca secara terpusat melalui Vite `import.meta.env` di [api_config.ts](file:///c:/Users/HP/project-flutter/QualiTrack-Team/frontend/src/shared/api/api_config.ts), lalu dikonsumsi oleh [axios_instance.ts](file:///c:/Users/HP/project-flutter/QualiTrack-Team/frontend/src/shared/api/axios_instance.ts) dan [file_url.ts](file:///c:/Users/HP/project-flutter/QualiTrack-Team/frontend/src/shared/utils/file_url.ts). **Jangan pernah menuliskan nilai URL server internal privat, kredensial, token, atau secret production ke repositori atau dokumentasi.**

### Daftar Variabel Environment

| Nama Variabel | Wajib | Default | Deskripsi |
|---|---|---|---|
| `VITE_API_BASE_URL` | Opsional | `'/api'` | Base URL tunggal Backend REST API (misalnya `https://api.example.com/api` saat deploy lintas domain, atau `'/api'` saat memakai proxy Vite/Nginx). |

### Contoh Template `.env.example` (Aman untuk Git)

```dotenv
# Backend API base URL (atau /api jika melalui reverse proxy / Vite dev proxy)
VITE_API_BASE_URL=/api
```

### Proxy Lokal (`vite.config.ts`)
Pada mode development (`npm run dev`), `vite.config.ts` meneruskan path berikut ke backend lokal:
- `/api` -> `http://localhost:5146` (`changeOrigin: true`, `secure: false`)
- `/uploads` -> `http://localhost:5146` (`changeOrigin: true`, `secure: false`)

---

## 6. Project Structure

Aplikasi menggunakan pendekatan **feature-based folder structure** di dalam `frontend/src/`:

```text
frontend/
├── .oxlintrc.json               # Konfigurasi Oxlint (react, typescript, oxc)
├── index.html                   # Entry HTML Vite
├── package.json                 # Skrip npm (dev, build, lint, preview, test) & dependencies
├── vite.config.ts               # Konfigurasi Vite & proxy /api, /uploads
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── tests/                       # 6 file automated test (35 tests, node --experimental-strip-types --test)
│   ├── axios_instance.test.mjs
│   ├── backend_text.test.mjs
│   ├── file_url.test.mjs
│   ├── in_flight_requests.test.mjs
│   ├── pagination.test.mjs
│   └── report_evidence.test.mjs
└── src/
    ├── main.tsx                 # Root render React + RoleProvider + RouterProvider
    ├── index.css / App.css      # Styling global & Tailwind CSS
    ├── assets/                  # Aset statis gambar/logo (LOGO_V2.png, Q.png, splash.png, hero.png)
    ├── routes/
    │   ├── lazy_pages.tsx       # React.lazy() export seluruh halaman untuk route code splitting
    │   └── router.tsx           # Definisi route publik, terproteksi, & RoleRoute dibungkus <Suspense>
    ├── shared/                  # Modul lintas-fitur yang reusable
    │   ├── api/
    │   │   ├── api_config.ts        # Sumber tunggal API_BASE_URL (VITE_API_BASE_URL || '/api')
    │   │   ├── axios_instance.ts    # Instance HTTP, Bearer JWT, _cacheBusted, & InFlightRequests
    │   │   ├── in_flight_requests.ts# Deduplikasi request asinkron identik yang masih berlangsung
    │   │   └── pagination.ts        # Parser X-Total-Count, buildPaginationParams, & getAllPages (max 100/page + dedup)
    │   ├── components/
    │   │   ├── date_picker.tsx
    │   │   ├── protected_route.tsx
    │   │   ├── public_only_route.tsx
    │   │   ├── role_route.tsx
    │   │   ├── table_pagination.tsx
    │   │   └── layout/          # app_layout.tsx, header.tsx, sidebar.tsx
    │   ├── context/
    │   │   ├── role_context.tsx
    │   │   ├── role_context_value.ts
    │   │   ├── role_session.ts
    │   │   └── use_role.ts
    │   ├── hooks/
    │   │   ├── use_async_resource.ts
    │   │   ├── use_department_colors.ts
    │   │   └── use_fetch.ts
    │   └── utils/
    │       ├── backend_text.ts      # Translasi error/sukses API & log aktivitas Backend ke English
    │       ├── date_utils.ts
    │       ├── file_url.ts
    │       ├── password_policy.ts
    │       └── role.ts
    └── features/                # Modul fitur domain (masing-masing punya api/, components/, hooks/, utils/)
        ├── audits/              # Audit Plan, AuditCalendar, Create/Edit Plan, Audit Checklist, Report Preview
        ├── auth/                # Sign In, Sign Up, Forgot Password, Verify OTP, Reset Password
        ├── capa/                # CAPA list, detail, create, status badge
        ├── checklist_templates/ # Admin: Checklist Template Management
        ├── dashboard/           # Dashboard Non-Admin (QM & Auditor) & AdminDashboard
        ├── departments/         # Admin: Department Management (warna & logo)
        ├── findings/            # Findings list (filter kategori BE), detail, create/edit, upload foto
        ├── iso_standards/       # Admin: ISO Standards Management
        ├── landing/             # Landing Page publik, video demo, carousel tim, custom cursor
        ├── profile/             # Profile (Admin vs Non-Admin), Edit Profile, Photo, Change Password, KPI
        ├── recent_changes/      # Admin: Audit trail perubahan admin & range date filter
        ├── spc_analysis/        # SPC Excel upload, kontrol batas LSL/USL, Control Chart, History & Detail
        ├── spc_units/           # Admin: Master satuan pengukuran SPC
        ├── system_configuration/# Admin: Timezone, Date Format, Finding Categories, CAPA Statuses
        ├── users/               # Admin: Users Management (search, filter, edit role/status, delete)
        └── users_activity/      # Admin: Daftar aktivitas user operasional & User Overview
```

---

## 7. Frontend Architecture

Arsitektur di dalam setiap modul `src/features/<feature>/` dipisahkan secara konsisten menjadi 3-4 lapisan tanggung jawab:

1. **API Layer (`api/*.ts`)**: Mengenkapsulasi tipe TypeScript DTO/interface, normalisasi payload/response dari backend, dan panggilan HTTP via `axios_instance`.
2. **Hooks Layer (`hooks/*.ts`)**: Mengelola *state* lokal fitur, loading/error, orkestrasi pemanggilan API, validasi sebelum submit, serta *refetch*.
3. **Presentation / Components Layer (`components/*.tsx`)**: Komponen React murni untuk UI, layout Tailwind, form, tabel, dan modal.
4. **Utilities / Constants Layer (`utils/*.ts`, `constants/*.ts`)**: Helper khusus domain (misalnya `status_color.ts` di SPC, `color_storage.ts` di System Configuration, `department_visuals.ts` di Departments).

**Pola Eksekusi Aplikasi:**
`main.tsx` membungkus `RouterProvider` di dalam `RoleProvider` sehingga seluruh komponen dalam pohon router selalu memiliki akses reaktif ke role sesi aktif tanpa perlu reload halaman (`F5`), sementara `src/routes/lazy_pages.tsx` memuat setiap komponen halaman dengan `React.lazy()` + `<Suspense>` di `router.tsx`.

---

## 8. Routing

Seluruh routing didefinisikan di `src/routes/router.tsx` (dan diimpor secara *lazy* dari `src/routes/lazy_pages.tsx`) menggunakan `createBrowserRouter`.

### Tabel Daftar Route

| Path | Komponen Halaman | Proteksi / Guard | Role Diizinkan |
|---|---|---|---|
| `/` | `LandingPage` | Publik | Semua (belum/sudah login) |
| `/login` | `SignInPage` | `PublicOnlyRoute` | Belum login |
| `/signup` | `SignUpPage` | `PublicOnlyRoute` | Belum login |
| `/forgot-password` | `ForgotPasswordPage` | Publik | Semua |
| `/verify-otp` (`/verify_otp`) | `VerifyOtpPage` | Publik (`/verify_otp` redirect ke `/verify-otp`) | Alur Signup / Forgot Password |
| `/reset-password` | `ResetPasswordPage` | Publik | Alur Forgot Password dengan reset token |
| `/dashboard` | `DashboardPage` | `ProtectedRoute` + `AppLayout` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/audits` | `AuditsPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/audits/new`, `/audits/:planId/edit` | `CreateAuditPlanPage` | `ProtectedRoute` + `RoleRoute` (`redirectTo="/audits"`) | `Admin`, `QualityManager` |
| `/audits/:planId/schedule/:scheduleId/checklist` | `AuditChecklistPage` | `ProtectedRoute` | `QualityManager`, `AuditorInternal` (terassign), `Admin` |
| `/audits/:planId/schedule/:scheduleId/report` | `AuditReportPreviewPage` | `ProtectedRoute` | Semua role web terautentikasi |
| `/findings` | `FindingsPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/findings/new`, `/findings/:id/edit` | `FindingFormPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/findings/:id` | `FindingDetailPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/capa` | `CapaPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/capa/new` | `CreateCapaPage` | `ProtectedRoute` + `RoleRoute` (`redirectTo="/capa"`) | `Admin`, `QualityManager`, `AuditorInternal` |
| `/capa/:id` | `CapaDetailPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/spc-analysis` | `SpcAnalysisPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/spc-analysis/history`, `/spc-analysis/history/:id` | `SpcHistoryPage`, `SpcResultDetailPage` | `ProtectedRoute` | `Admin`, `QualityManager`, `AuditorInternal` |
| `/profile`, `/profile/edit` | `ProfilePage`, `EditProfilePage` | `ProtectedRoute` | Semua role web terautentikasi |
| `/users` | `UsersPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/iso-standards` | `IsoStandardsPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/departments` | `DepartmentsPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/templates` | `ChecklistTemplatesPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/spc-units` | `SpcUnitsPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/recent-changes` | `RecentChangesPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/users-activity` | `UsersActivityPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/user-overview`, `/user-overview/:userId` | `UserOverviewPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `/settings`, `/system-configuration` | `SystemConfigurationPage` | `ProtectedRoute` + `RoleRoute` (`Admin` only) | `Admin` |
| `*` | Redirect | Fallback | Dialihkan ke `/login` |

---

## 9. Component Documentation

### A. Komponen Shared (`src/shared/components/`)

| Komponen | Lokasi | Props Utama | Fungsi & Penggunaan |
|---|---|---|---|
| `AppLayout` | `shared/components/layout/app_layout.tsx` | *Tidak ada (uses `<Outlet />`)* | Wrapper shell halaman terautentikasi: Header sticky di atas, Sidebar di kiri (drawer pada layar `< md`), dan `<main>` scrollable. |
| `Header` | `shared/components/layout/header.tsx` | `toggleSidebar: () => void` | Menampilkan tombol hamburger mobile, brand `QualiTrack`, serta avatar link menuju `/profile`. |
| `Sidebar` | `shared/components/layout/sidebar.tsx` | `isOpen: boolean; onClose: () => void` | Menu navigasi dinamis berdasarkan `role` (`adminMenuItems` untuk `Admin` dengan 8 menu; `baseMenuItems` untuk `QualityManager`/`AuditorInternal` dengan 5 menu + tombol `+ New Audit` khusus `QualityManager`). Menangani modal konfirmasi Logout. |
| `ProtectedRoute` | `shared/components/protected_route.tsx` | *Outlet* | Mengecek keberadaan `token` di `localStorage`; jika kosong, redirect ke `/login`. |
| `PublicOnlyRoute` | `shared/components/public_only_route.tsx` | *Outlet* | Mencegah user yang sudah memiliki `token` membuka `/login` atau `/signup` (redirect ke `/dashboard`). |
| `RoleRoute` | `shared/components/role_route.tsx` | `allow: string[]; redirectTo?: string` | Memvalidasi `normalizeRole(role)` terhadap array `allow`; menunggu `loading` jika `token` ada, lalu redirect ke `redirectTo` (default `/dashboard`) jika tidak berwenang. |
| `TablePagination` | `shared/components/table_pagination.tsx` | `currentPage`, `totalResults`, `pageSize`, `onPageChange` | Kontrol pagination tabel/kartu (*Showing X to Y of Z entries*, `Previous`, maksimal 3 tombol halaman aktif, `Next`). Digunakan di halaman Users, ISO Standards, Departments, Checklist Templates, SPC Units, Recent Changes, Users Activity, dan User Overview (`pageSize = 7`), Audit Report Dashboard (`pageSize = 8`), serta Audits, Findings, CAPA, dan SPC History (`pageSize = 10`). |
| `DatePicker` | `shared/components/date_picker.tsx` | `value: string` (`yyyy-mm-dd`), `onChange`, `min?`, `max?`, `placeholder?` | Input tanggal terformat `dd-mm-yyyy` untuk tampilan input dengan auto-masking dan popup kalender bulanan dimulai dari hari Senin (`Mon`–`Sun`), mendukung tombol `Today`. |

### B. Utilitas & Komponen Kunci Fitur

| Komponen / Modul | Lokasi | Props / API Utama | Fungsi |
|---|---|---|---|
| `date_utils.ts` | `shared/utils/date_utils.ts` | `parseUtcDate`, `setSystemDateConfig`, `formatDisplayDate`, `formatDisplayDateTime`, `formatUpdatedDate`, `formatRelativeDate`, `formatDateParts`, `formatMonthYear`, `toLocalIsoDate` | Standardisasi parsing UTC backend ke waktu lokal/timezone konfigurasi dan formatting ramah manusia (default `dd MMM yyyy`, contoh `27 Aug 2026`). |
| `AuditCalendar` | `audits/components/audit_calendar.tsx` | `audits: AuditPlan[]; selectedDate: string \| null; onSelectDate: (isoDate: string \| null) => void` | Kalender bulanan *full-width* (Senin–Minggu) dengan titik indikator warna dinamis sesuai departemen BE, highlight hari ini, pilihan tanggal solid `#0f2c52`, dan legend departemen aktif. |
| `ColorPicker` | `system_configuration/components/color_picker.tsx` | Nilai warna & callback perubahan | Pemilih warna HEX dengan validasi/ekspansi input untuk Finding Category, CAPA Status, dan Departments. |
| `SpcResultCard` | `spc_analysis/components/spc_result_card.tsx` | `result: SpcResult \| null` | Menampilkan ringkasan statistik (`Mean`, `Std Dev`, `UCL`, `LCL`, `Cp`, `Cpk`, `Data Points`, `Status`) dan `LineChart` Control Chart Recharts lengkap dengan deteksi titik *Out of Control*. |

---

## 10. State Management

Aplikasi tidak menggunakan library state eksternal (seperti Redux/Zustand). Pengelolaan state memakai pola ringan berbasis React:

1. **Global Session & Role State (`shared/context/`):**
   - Dipecah secara bersih menjadi `role_context.tsx` (provider), `use_role.ts` (hook konsumsi), `role_context_value.ts` (definisi nilai context), dan `role_session.ts` (akses penyimpanan sesi) agar memenuhi aturan `react/only-export-components`.
   - Menyimpan state `role` dan `loading` yang disinkronkan antara `localStorage` (`token`, `role`, `fullName`) dan server (`GET /profile`), memancarkan `qualitrack:session-changed` dari `saveSession()` / `clearSession()`, serta mendengarkan event `storage` dan `visibilitychange` (throttled `60.000 ms`).
2. **Server Data Fetching & Concurrency (`useAsyncResource`, `useFetch` & `InFlightRequests`):**
   - `shared/hooks/use_async_resource.ts` menyatukan lifecycle request (`data`, `loading`, `error`, `refetch`) dengan `requestRef` untuk mengabaikan respons request yang kedaluwarsa/dibatalkan; `use_fetch.ts` dan hook domain (`use_users.ts`, `use_departments.ts`, `use_audit_plans.ts`, `use_audit_report.ts`, `use_capas.ts`, dll.) memanfaatkannya untuk menjaga konsistensi state.
   - `shared/api/in_flight_requests.ts` (`InFlightRequests`) digunakan di `axios_instance.ts` (`getReferenceData`) agar pemanggilan GET referensi yang identik dan berlangsung bersamaan memakai satu Promise bersama.
3. **Konfigurasi Tanggal & Warna Sistem (`localStorage`):**
   - `qualitrack_date_format` dan `qualitrack_utc_offset` disimpan via `setSystemDateConfig()` agar format tampilan tanggal di kartu/tabel mengikuti pengaturan Admin yang aktif.
   - `color_storage.ts` menyimpan cache warna kategori finding/status CAPA sebagai *fallback* tambahan di samping `hexaCode` dari API.

---

## 11. API Integration

Semua panggilan REST API berjalan melalui instance Axios tunggal di `shared/api/axios_instance.ts` (`baseURL` dari `api_config.ts`, default `'Content-Type': application/json`, dan header `'Content-Type': undefined` untuk `FormData`). Endpoint ber-pagination mengonsumsi kontrak `pageNumber` & `pageSize` serta membaca header CORS (`X-Total-Count`, `X-Total-Pages`, `X-Current-Page`, `X-Page-Size`) melalui [pagination.ts](file:///c:/Users/HP/project-flutter/QualiTrack-Team/frontend/src/shared/api/pagination.ts): `Audits` (tab operasional), `Findings`, `CAPA`, `SPC History`, `ISO Standards`, `SPC Units`, dan `Departments` (tabel) memakai *server-side pagination* per halaman UI, sedangkan `Users`, `Checklist Templates`, dan titik kalender bulanan penuh pada `Audits` tetap memakai `getAllPages()` (`pageSize = 100` dengan deduplikasi `id`).

### Pemetaan Endpoint per Modul

| Modul / Fitur | Method & Endpoint | Sumber File (`src/features/...`) |
|---|---|---|
| **Auth** | `POST /auth/login`, `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-otp`, `POST /auth/logout`, `GET /auth/whoami`, `POST /auth/forgot-password/request-otp`, `POST /auth/forgot-password/verify-otp`, `POST /auth/forgot-password/reset`, `POST /auth/change-password`, `POST /auth/request-email-change-otp`, `POST /auth/verify-email-change` | `auth/api/auth_api.ts` |
| **Profile & PIC** | `GET /profile`, `PUT /profile`, `POST /profile/photo`, `DELETE /profile/photo`, `GET /profile/kpi`, `GET /profile/recent-activity`, `GET /users/auditors`, `GET /users`, `GET /users/pic-candidates` | `auth/api/auth_api.ts`, `profile/api/profileApi.ts` |
| **Dashboard (Non-Admin)** | `GET /dashboard/summary`, `GET /quality-scores/overall-trend` (fallback `GET /dashboard/quality-trends`), `GET /dashboard/compliance-score`, `GET /dashboard/audit-schedule`, `GET /dashboard/monthly-report` | `dashboard/api/dashboard_api.ts` |
| **Admin Dashboard & Trail** | `GET /admin/dashboard` | `dashboard/api/admin_api.ts`, `recent_changes/api/recent_changes_api.ts`, `users_activity/api/users_activity_api.ts` |
| **Audits & Sessions** | `GET/POST /audit-plans`, `GET/PUT/DELETE /audit-plans/:id`, `GET /users/auditors` (fallback `/auth/auditors`), `POST /audit-sessions`, `GET /audit-sessions/by-schedule/:id`, `GET /audit-sessions/:id`, `PATCH /audit-sessions/:id/complete`, `PATCH /audit-sessions/:id/cancel`, `POST/GET /audit-sessions/:id/summary`, `GET /audit-responses/by-session/:id`, `POST /audit-responses/batch`, `POST /audit-responses/progress`, `GET/POST /uploads/audit-response/:responseId` | `audits/api/*` |
| **Audit PDF Report** | `GET /pdf/audit-report/:sessionId/link`, `GET /pdf/audit-report/:sessionId` (blob) | `audits/api/pdf_api.ts`, `dashboard/api/dashboard_api.ts` |
| **Findings** | `GET/POST /findings`, `GET/PUT /findings/:id`, `PATCH /findings/:id/status`, `GET /findings/without-capa`, `GET /findings/by-session/:sessionId`, `GET/POST /uploads/finding/:findingId`, `DELETE /uploads/:fileId` | `findings/api/findings_api.ts` |
| **CAPA** | `GET /capas`, `GET /capas/overdue`, `GET/PUT/DELETE /capas/:id`, `POST /capas/finding/:findingId`, `PATCH /capas/:id/status`, `POST /capas/:id/actions`, `POST /capas/:id/closeout` | `capa/api/capa_api.ts` |
| **SPC Analysis** | `POST /spc/analyze` (multipart Excel), `GET /spc/history`, `GET /spc/:id`, `GET /spc/list-units` | `spc_analysis/api/spc_api.ts` |
| **Users (Admin)** | `GET /admin/users` (fallback `/users`), `GET/PUT /users/:id` (fallback `/admin/users/:id`), `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/status` | `users/api/users_api.ts` |
| **ISO Standards (Admin)** | `GET/POST /admin/iso-standards`, `GET/PUT /admin/iso-standards/:id`, `PATCH /admin/iso-standards/:id/status` | `iso_standards/api/iso_standards_api.ts` |
| **Departments (Admin)** | `GET/POST /departments`, `GET/PUT/DELETE /departments/:id`, `PATCH /departments/:id/status`, `POST/DELETE /departments/:id/logo` | `departments/api/departments_api.ts`, `shared/hooks/use_department_colors.ts` |
| **Checklist Templates** | `GET/POST /checklists`, `GET/PUT/DELETE /checklists/:id`, `GET /checklists/:id/items` | `checklist_templates/api/checklist_templates_api.ts`, `audits/api/checklist_api.ts` |
| **SPC Units (Admin)** | `GET/POST /admin/spc-units`, `GET/PUT /admin/spc-units/:id`, `PATCH /admin/spc-units/:id/status` | `spc_units/api/spc_units_api.ts` |
| **System Configuration** | `GET /system-config/timezone/options`, `GET/PUT /system-config/timezone`, `GET/PUT /system-config/date-format`, `GET/POST /system-config/finding-categories`, `PUT/DELETE /system-config/finding-categories/:id`, `GET/POST /system-config/capa-statuses`, `PUT/DELETE /system-config/capa-statuses/:id` | `system_configuration/api/system_config_api.ts` |

---

## 12. Authentication Handling

1. **Login & Pembatasan Platform:**
   - `use_auth.ts` memanggil `POST /auth/login`. Jika role ternormalisasi (`normalizeRole`) bernilai `'Auditee'`, login ditolak di sisi FE dengan pesan *"Auditee role is not permitted to sign in to the web platform."*
   - `SignUpPage` hanya menyediakan pilihan role `AuditorInternal` dan `QualityManager`.
   - Setelah sukses, `saveSession()` menyimpan `token`, `role`, dan `fullName` ke `localStorage`, memanggil `syncSession(normalizedRole)`, dan menavigasikan user ke `/dashboard`.
2. **Injeksi Token & Anti-Cache:**
   - Request interceptor di `axios_instance.ts` menyisipkan header `Authorization: Bearer <token>` bila token ada, mengikat `_sessionToken` ke request, serta menambahkan parameter `_cacheBusted=${Date.now()}` dan header `Cache-Control: no-cache, no-store, must-revalidate` pada setiap request `GET`.
3. **Deteksi Perubahan Role Server (`JWT Staleness Check`):**
   - `RoleProvider` memanggil `getProfile()` saat mount dan saat tab kembali aktif. Jika `profile.role` berbeda dengan `localStorage.getItem('role')`, sesi langsung dihapus via `clearSession()` dan diarahkan ke `/login?reason=role-changed` agar pengguna masuk ulang dengan klaim JWT baru.
4. **Penanganan Token Kedaluwarsa (`401 Unauthorized` & Isolasi Sesi):**
   - Response interceptor pada `axios_instance.ts` mendeteksi HTTP `401` (kecuali pada `/login` atau `/forgot-password`), memverifikasi `_sessionToken` agar respons `401` dari sesi lama tidak menimpa sesi baru (`sameSession`), lalu menghapus `token`/`role`/`fullName`, memancarkan `qualitrack:session-changed`, dan me-redirect ke `/login`.
5. **Password Policy (`shared/utils/password_policy.ts`):**
   - Disamakan dengan backend (`PASSWORD_MIN_LENGTH = 8`, kombinasi huruf kecil, huruf besar, angka, dan karakter spesial) untuk Sign Up, Reset Password, Edit Profile, dan Change Password modal.

---

## 13. Feature Implementation

| Fitur | Ringkasan Implementasi Teknis |
|---|---|
| **Landing Page** | Menggunakan CSS kustom di `landing.css` (kelas `.landing`), efek mouse follow pada kartu fitur, scrollspy aktif (`useActiveSection`), video demo *autoplay muted* via `IntersectionObserver`, Team Carousel, serta kursor standar browser ber-branding QualiTrack dengan adaptasi interaksi (`text`, `pointer`, `auto`, `not-allowed`) dan fallback `@media (hover: hover) and (pointer: fine)` + `@media (forced-colors: active)`. |
| **Dashboard (Non-Admin)** | Merender `QualityTrend` (Recharts AreaChart filter `3/6/12 Month`), `AuditSchedule` (*Upcoming Audits* yang menyaring jadwal selesai + tombol `Calendar View ->` ke `/audits`), `SummaryCards` (`Active Audit`, `Total CAPA`, `CAPA Open`, `CAPA Overdue`), `ComplianceScore` (tersinkronisasi hanya dengan departemen yang aktif di master), dan `AuditReport` (urut jadwal `Completed` lebih dulu + terbaru, pagination `8` kartu/halaman via `TablePagination`, tombol `Download` PDF & `View Report`). |
| **Admin Dashboard** | Merender `AdminSummaryCards` (5 metrik master data), `AdminUsersActivity` (pratinjau aktivitas operasional + link *View All*), dan `AdminRecentChanges` (pratinjau perubahan admin + link *View All*). |
| **Audits** | `AuditsPage` menampilkan `AuditCalendar` *full-width* (memuat kalender penuh `getAuditPlans()`) di atas daftar kartu `AuditCard` dengan 3 tab operasional (`All Audits`, `Priority`, `Overdue`) yang memakai *server-side pagination* `10`/halaman (`getAuditPlansPage({ operational: true, filter: tab })`) dan beralih ke filter lokal tanggal saat pengguna mengklik tanggal pada kalender (*Showing audits on ...*). `use_audit_checklist.ts` memprioritaskan template `itemCount > 0` (`useCallback`/`useMemo` bebas stale hook); `ChecklistItemCard` mendukung unggah & pratinjau evidence `Pass` (*Add Evidence*) serta unggah foto bukti temuan `Fail` (*Add Finding Evidence* ke `/uploads/finding/:findingId`) dan pratinjau `View PDF`; `AuditSummaryModal` mengunci penutupan & textarea saat `saving`; dan `AuditReportPreviewPage` + `use_audit_report.ts` / `report_evidence.ts` memuat pratinjau inline evidence `Pass` & `Fail` per item checklist (batch concurrency maks `6`, dukungan `View PDF`, dan banner *"Some evidence could not be loaded."* + tombol `Retry`), serta ekspor PDF tersinkronisasi *SHA-256 fingerprint* & atomic write Backend `09c921a`. |
| **Findings** | `FindingsPage` memakai *server-side operational pagination* (`getFindingsPage({ operational: true, pageNumber, pageSize: 10, categoryName })`, menyembunyikan temuan dengan CAPA terminal `Closed > 24 jam` selaras BE `71d107f`) disertai pengamanan batas `currentPage` saat total halaman berubah, dan menampilkan **filter chip kategori dinamis berwarna** dari `/system-config/finding-categories`. `FindingCard` menampilkan badge status (`Open`, `In Progress`, `Closed`), kategori, klausul, dan tanggal; `FindingDetailPage` menampilkan badge **Category** dinamis & **Clause Reference**; `FindingFormPage` mengunci *Clause Reference* *read-only* saat tertaut `checklistItemId`. |
| **CAPA** | `CapaPage` memakai *server-side operational pagination* (`getCapasPage({ operational: true, pageNumber, pageSize: 10 })`, didukung pelacakan `ClosedAt` di BE `71d107f` agar item `Closed > 24 jam` tersaring rapi dari tampilan operasional dan non-terminal urut `Deadline ASC` di atas terminal) bersama status dinamis & warna kategori temuan. Mendukung ubah status langsung dengan *optimistic rollback*, `CreateCapaPage` (`/capa/new`), serta `CapaDetailPage` (log `actions` diterjemahkan via `translateActivityDescription` di `backend_text.ts`). |
| **SPC Analysis** | `SpcAnalysisForm` menerima file Excel (`.xlsx`/`.xls`, maks 10 MB), `Product Name`, `Target Value`, unit dinamis dari `/spc/list-units`, `LSL`, `USL` (validasi `LSL < USL`), dan deskripsi; hasil ditampilkan di `SpcResultCard` lengkap dengan Control Chart UCL/LCL. Riwayat tersedia di `/spc-analysis/history` dengan filter status & periode (`All Time`, `3 Months`, `6 Months`, `1 Year`), *server-side pagination* (`pageSize = 10`), serta proteksi respons kedaluwarsa (*cancellation guard*). |
| **User Management (Admin)** | `UsersPage` mendukung pencarian teks (nama/email di sisi klien karena `/admin/users` hanya mencocokkan `FullName`), filter Role (`Quality Manager`, `Auditor Internal`, `Auditee`) & Status server-side, pagination 7 baris/halaman, edit user/role/status, dan hapus/nonaktifkan (`404`-only fallback di `users_api.ts` agar error `401`/`403` tidak tertutupi). Akun `Admin` disaring agar tidak tampil di tabel pengelolaan user. |
| **ISO Standards Management (Admin)** | Tabel dengan ikon adaptif kode ISO (`9001`, `14001`, `45001`, `27001`, `22000`, `19011`, `50001`), status aktif/nonaktif, *server-side pagination* (`pageNumber`/`pageSize = 7` + `X-Total-Count`), serta modal Add, Edit, dan Delete. |
| **Departments Management (Admin)** | Tabel alfabetis (urutan server `Name ASC, Id`) dengan logo/ikon departemen & warna aksen dinamis, *server-side pagination* (`pageNumber`/`pageSize = 7` + `X-Total-Count`), form inline *Add Department* (nama, toggle status awal, pemilih warna `ColorPicker` / warna otomatis `autoDepartmentColor`, serta upload logo), plus modal Edit & Delete. Hook `useDepartments()` tetap unpaginated untuk dropdown & kalender. |
| **Checklist Templates Management (Admin)** | Filter pencarian + dropdown standar ISO aktif (`isoStandardId`/`departmentId` di query API `/checklists`, dimuat via `getAllPages`), mode tampilan *list / create / edit* tersinkronisasi lewat query string (`?action=create` / `?action=edit&id=...`), pengiriman `isoStandardId` dan `departmentId` saat edit (`UpdateTemplatePayload`), proteksi template bawaan sistem (`isSystemTemplate` menampilkan badge `System` / `Locked` agar tombol Edit/Delete tidak memicu error 400 BE), dan penandaan template yang memakai ISO/Departemen nonaktif. Fungsi mati lama (`createChecklist`/`updateChecklist`) di `checklist_api.ts` telah dihapus. |
| **SPC Unit Management (Admin)** | CRUD tabel satuan SPC (`Unit Name`, `Symbol`, `Description`, `Status`, `Created`) dengan modal Add, Edit, Delete, serta *server-side pagination* (`pageNumber`/`pageSize = 7` + `X-Total-Count`). |
| **System Configuration (Admin)** | Mengelola 3 area: (1) *General Settings* (opsi Time Zone diambil dinamis dari `getTimeZoneOptions()` berlabel bahasa Inggris `Western`/`Central`/`Eastern Indonesia Time` + fallback, dan 4 Date Format: `DD MMM YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`, `DD-MM-YYYY`), (2) *Findings Category* CRUD + `ColorPicker` + severity, dan (3) *CAPA Statuses* CRUD + `ColorPicker` + `orderIndex` + `isTerminal`. Kegagalan hapus kategori/status (`409 Conflict` karena masih digunakan) ditampilkan di modal konfirmasi dan tidak menghapus baris dari UI secara diam-diam. |
| **Recent Changes & Users' Activity (Admin)** | `RecentChangesPage` menyaring aktivitas admin dari `/admin/dashboard` dengan search, filter modul ter-normalisasi (`formatEntityType`), dan filter kalender rentang 2 tanggal (Minggu dimulai Senin `Mo–Su`). `UsersActivityPage` dan `UserOverviewPage` menampilkan log aktivitas operasional user (`Quality Manager`, `Auditor Internal`, `Auditee`) dengan pagination 7 baris. |
| **Profile** | `ProfilePage` membedakan tampilan `Admin` (informasi akun + tombol `Change Password`), `Quality Manager` (tanpa kartu KPI individual, selaras dengan Mobile), serta `Auditor Internal` (menampilkan Quality Gauge, ringkasan KPI, dan Recent Activity). `EditProfilePage` men-staging perubahan/hapus foto sebelum `Save Changes`; `ChangePhotoModal` membatasi unggah lokal hanya **PNG/JPEG** (`JPG, PNG up to 5MB`, selaras `SkiaSharp` BE) dan mengonversi gambar non-PNG/JPEG dari URL/Drive/preset menjadi JPEG via canvas. |

---

## 14. Error Handling

1. **Translasi Pesan & Aktivitas Backend (`shared/utils/backend_text.ts`):** Fungsi `translateBackendMessage` memetakan pesan error/sukses berbahasa Indonesia dari ASP.NET Core (baik respons objek `{ message, title, detail, errors }` maupun *plain string*) ke English di interceptor response `axios_instance.ts`, sementara `translateActivityDescription` memformat log aktivitas dashboard & tindakan CAPA.
2. **Isolasi Sesi 401 & Pembatalan Request Aman:** Handler `401` membandingkan token request (`_sessionToken`) dengan sesi `localStorage` aktif agar respons `401` tertinggal dari sesi sebelumnya tidak pernah menghapus sesi login yang lebih baru.
3. **Penanganan 404, Fetch Error & Evidence Parsial:** `useAsyncResource` / `useFetch` menjaga state aman dari *stale race condition* (`requestRef`) dan `useFetch` memformat pesan aman *"Data is not available yet."* untuk status `404`. Di `AuditReportPreviewPage`, kegagalan sebagian request evidence ditampung sebagai `evidenceWarning` dengan tombol **Retry** tanpa menghapus evidence item lain yang berhasil termuat.
4. **UI Error & Optimistic Rollback:** Setiap form dan tabel memiliki banner error terisolasi; mutasi seperti perubahan status CAPA di `CapaPage` langsung mengembalikan state sebelumnya jika request ke API gagal.

---

## 15. Coding Standards

- **Penamaan File & Direktori:** *snake_case* pada nama file fitur & shared (`audits_page.tsx`, `use_audit_plans.ts`, `date_utils.ts`), dengan pengecualian folder `landing/` (`LandingPage.tsx`, `HeroDots.tsx`, `TeamCarousel.tsx`, `Reveal.tsx`).
- **Penamaan Simbol React:** *PascalCase* untuk komponen React; *camelCase* awalan `use` untuk hooks; *UPPER_SNAKE_CASE* untuk konstanta konfigurasi/peta.
- **Aturan Linter (`.oxlintrc.json`):**
  - Plugin aktif: `react`, `typescript`, `oxc`.
  - `react/rules-of-hooks`: `"error"`.
  - `react/only-export-components`: `"warn"` (`allowConstantExport: true`).
  - Status aktual pada `2026-12-06`: **0 warnings and 0 errors** (`171 files`, `116 rules`).
- **TypeScript Strict Compilation:** Setiap perubahan wajib lolos `tsc -b` tanpa error tipe sebelum di-bundle oleh Vite.

---

## 16. Build Instructions

1. **Jalankan Automated Unit & Module Tests (`35/35` pass)**
   ```bash
   npm test
   ```
   Menjalankan 6 file pengujian di `frontend/tests/*.test.mjs` memakai Node.js test runner (`node --experimental-strip-types --test --test-concurrency=1 --test-timeout=20000`).

2. **Jalankan Linter (`oxlint` -> `0 warnings and 0 errors` pada `171` file)**
   ```bash
   npm run lint
   ```

3. **Verifikasi Type-Checking & Production Build**
   ```bash
   npm run build
   ```
   Perintah ini menjalankan `tsc -b && vite build`, mengompilasi `2638 modules` ter-split lewat `React.lazy()` (chunk terbesar `CartesianChart` `340.35 kB`, `index` `306.06 kB`, nol chunk `> 500 kB`), dan menghasilkan aset statis siap deploy di direktori `frontend/dist/`.

4. **Pratinjau Hasil Production Build Secara Lokal**
   ```bash
   npm run preview
   ```

---

## 17. Troubleshooting

| Masalah Umum | Penyebab | Solusi |
|---|---|---|
| Setelah login Admin diarahkan ke `/login?reason=role-changed` | Role di server berubah tetapi token JWT di browser masih menyimpan klaim role lama. | Login ulang di `/login` agar backend menerbitkan JWT baru sesuai role terkini. |
| Foto profil / lampiran finding gagal tampil di development atau saat proxy domain sama | Path `/uploads/...` mengandalkan proxy `/uploads` (`vite.config.ts`) di dev atau reverse proxy same-origin di production bila `VITE_API_BASE_URL` kosong/`/api`. | Di dev lokal, pastikan backend berjalan di port `5146` untuk proxy `/uploads` Vite; di production, teruskan path `/uploads/` pada Nginx/reverse proxy atau isi `VITE_API_BASE_URL` ke domain API penuh. |
| User baru tidak bisa login atau login ditolak karena `Auditee` | Email belum diverifikasi OTP, atau akun memiliki role `Auditee`. | Akun `Auditee` khusus aplikasi Mobile. Untuk role Web (`QualityManager`/`AuditorInternal`) yang belum terverifikasi, lakukan verifikasi OTP via alur `/signup` -> `/verify-otp`. |
| Perubahan status/data tidak langsung muncul di daftar | Cache browser agresif terhadap endpoint `GET`. | `axios_instance.ts` sudah menyuntikkan parameter `_cacheBusted` dan header `no-cache`; pastikan tidak ada service worker/proxy eksternal yang menimpa header `Cache-Control`. |
| Build gagal saat deployment karena error route 404 saat refresh halaman | Server hosting statis belum mengarahkan seluruh sub-path ke `index.html`. | Konfigurasikan *SPA fallback rewrite* (`/* -> /index.html`, HTTP 200) pada web server (Nginx, Netlify, Vercel, Cloudflare Pages). |

---

## 18. Dependencies

Data diverifikasi langsung dari `frontend/package.json` dan metadata `package.json` masing-masing paket di `node_modules/`.

### Runtime Dependencies

| Paket | Versi (`package.json`) | Lisensi | Kegunaan |
|---|---|---|---|
| `axios` | `^1.20.0` | MIT | HTTP client untuk komunikasi REST API |
| `lucide-react` | `^1.42.0` | ISC | Library ikon UI berbasis SVG |
| `react` | `^19.2.8` | MIT | Core UI library |
| `react-dom` | `^19.2.8` | MIT | DOM renderer untuk React |
| `react-router-dom` | `^7.18.2` | MIT | Routing SPA client-side |
| `recharts` | `^3.10.1` | MIT | Grafik Area & Control Chart SPC |

### Development Dependencies

| Paket | Versi (`package.json`) | Lisensi | Kegunaan |
|---|---|---|---|
| `@tailwindcss/postcss` | `^4.3.3` | MIT | Integrasi Tailwind CSS v4 dengan PostCSS |
| `@types/node` | `^24.13.3` | MIT | Definisi tipe Node.js |
| `@types/react` | `^19.2.18` | MIT | Definisi tipe React |
| `@types/react-dom` | `^19.2.4` | MIT | Definisi tipe ReactDOM |
| `@vitejs/plugin-react` | `^6.1.0` | MIT | Plugin React & Fast Refresh untuk Vite |
| `autoprefixer` | `^10.6.1` | MIT | Vendor prefix otomatis PostCSS |
| `oxlint` | `^1.79.0` | MIT | Linter cepat Rust-based untuk JS/TS/React |
| `postcss` | `^8.5.31` | MIT | Processor pipeline CSS |
| `tailwindcss` | `^4.3.3` | MIT | Framework CSS utility-first |
| `typescript` | `~6.0.2` | Apache-2.0 | Compiler & type checker TypeScript |
| `vite` | `^8.2.2` | MIT | Dev server & production bundler |

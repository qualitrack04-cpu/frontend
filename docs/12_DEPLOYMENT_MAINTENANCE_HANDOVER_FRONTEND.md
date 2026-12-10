# Kontribusi Frontend untuk Deployment, Maintenance & Handover Guide (Dokumen 12) — QualiTrack

| Atribut | Detail |
|---|---|
| **Dokumen Induk** | 12 / Deployment, Maintenance & Handover Guide *(PIC: Frontend, Backend, Mobile — Format Markdown/PDF)* |
| **Bagian** | Panduan Build, Deployment, Pemeliharaan, Release Notes & Handover Frontend Web |
| **PIC Bagian Ini** | Frontend Developer (Habib) |
| **Versi / Tanggal** | `1.2.0` — `2026-12-06` |

> Dokumen ini berisi seluruh komponen **Frontend Web** untuk digabungkan ke dokumen induk **12 - Deployment, Maintenance & Handover Guide** bersama panduan server Backend dan build rilis Mobile.

---

## 1. Web Deployment Overview

Aplikasi **QualiTrack Web Frontend** dikompilasi menjadi aset statis murni (`HTML`, `CSS`, `JS`, dan media di folder `frontend/dist/`) oleh **Vite**. Karena tidak memerlukan runtime Node.js saat *production serving*, hasil build dapat di-host di layanan static web hosting atau reverse proxy seperti **Nginx**, **Vercel**, **Netlify**, **Cloudflare Pages**, maupun IIS/Caddy di server yang sama dengan Backend.

---

## 2. Environment Configuration (Development, Staging & Production)

Frontend hanya mengonsumsi variabel lingkungan build-time berawalan `VITE_` (tanpa menyimpan secret/password apa pun):

### Template `.env.example` (Wajib Disertakan di Serah Terima)

```dotenv
# Backend API base URL (gunakan /api jika melalui Vite dev proxy atau reverse proxy satu domain)
VITE_API_BASE_URL=/api
```

> **Peringatan Keamanan:** Jangan pernah menuliskan URL endpoint privat internal, API key, atau kredensial apa pun ke dalam dokumentasi ini maupun commit `.env` production ke Git.

---

## 3. Prosedur Web Deployment

### A. Build Aset Produksi
Jalankan di direktori `frontend/`:

```bash
npm ci
npm test
npm run lint
npm run build
```

Output build berada pada `frontend/dist/` (`index.html` dan `dist/assets/*`). Pastikan proses `tsc -b && vite build` keluar dengan kode `0`.

### B. Konfigurasi Wajib Hosting Statis (**SPA Fallback Rewrite**)
Karena routing dikelola di sisi browser oleh `react-router-dom` (`createBrowserRouter`), seluruh permintaan path selain file aset nyata **harus dikembalikan ke `/index.html` dengan status HTTP `200`** agar refresh halaman pada route seperti `/audits`, `/findings`, atau `/settings` tidak menghasilkan `404 Not Found`:

- **Contoh Nginx (`nginx.conf`):**
  ```nginx
  location / {
      try_files $uri $uri/ /index.html;
  }
  ```
- **Contoh Reverse Proxy `/api` dan `/uploads` (jika satu domain dengan Backend):**
  Teruskan `/api/` dan `/uploads/` ke server Backend sebelum rule `try_files` SPA agar panggilan API dan gambar upload tidak jatuh ke `index.html`.
- **Header Cache Asset:** File di `dist/assets/*` memiliki hash konten unik sehingga aman di-cache lama, sedangkan `dist/index.html` sebaiknya diberi `Cache-Control: no-cache` agar rilis frontend baru langsung diterima browser pengguna.

### C. Rollback Procedure (Sisi Web)
1. Untuk layanan berbasis PaaS (Vercel/Netlify/Cloudflare Pages): lakukan **Instant Rollback** ke deployment ID stabil sebelumnya dari dashboard platform.
2. Untuk server statis mandiri/Nginx: `git checkout <commit-atau-tag-stabil>` pada repo `frontend`, jalankan `npm ci && npm run build`, lalu ganti folder `dist/` yang dilayani web server.

---

## 4. Release Notes Frontend (Versi `1.2.0` — `2026-12-06`)

Perubahan utama pada iterasi akhir FE Web (branch `develop`):
1. **Landing Page Custom Cursor Redesign (`landing.css`):** Mengganti kursor bolpoin kuning dengan kursor panah & tangan standar ber-branding QualiTrack (`#0b3b6f` / `#155DFC`), adaptasi interaksi (`text`, `pointer`, `auto`, `not-allowed`), pembatasan perangkat pointer presisi (`hover: hover` & `pointer: fine`), serta fallback mode kontras tinggi (`forced-colors: active`).
2. **Standardisasi Tanggal Terpusat (`date_utils.ts` & `system_configuration_page.tsx`):** Menyatukan parsing UTC dan tampilan tanggal human-readable di seluruh halaman admin & non-admin dengan default `dd MMM yyyy` (`27 Aug 2026`), menyederhanakan opsi format di System Configuration menjadi 4 pilihan, dan menyelaraskan kalender range `Recent Changes` ke awal minggu Senin (`Mo`–`Su`).
3. **Kalender Bulanan Audit Full-Width (`audit_calendar.tsx` & `audits_page.tsx`):** Memindahkan tampilan kalender bulanan audit secara *full-width* dan ringkas ke menu `/audits` dengan indikator warna departemen dinamis dari Backend, filter tanggal per klik, serta tautan cepat `Calendar View ->` dari Dashboard.
4. **Filter Kategori Dinamis Findings (`findings_page.tsx`):** Mengganti filter temuan di `/findings` menjadi chip kategori dinamis yang tersinkronisasi dari `GET /system-config/finding-categories` (urutan `Major NC`, `Minor NC`, lalu lainnya) selaras dengan Mobile, sambil mempertahankan badge status pada tiap kartu.
5. **Perbaikan Sinkronisasi Login Role Admin (`role_context.tsx`, `use_auth.ts`, `sidebar.tsx`):** Mengeliminasi bug di mana akun Admin sempat melihat halaman non-Admin sebelum menekan `F5` melalui `saveSession`, `clearSession`, dan custom event `qualitrack:session-changed`.
6. **Penyelarasan Kontrak API & Server-Side Pagination (`pagination.ts`, `2026-12-03`):** Menambahkan parser pagination terpusat (`X-Total-Count`, `X-Total-Pages`, `X-Current-Page`, `X-Page-Size`), menerapkan *server-side pagination* pada `ISO Standards`, `SPC Units`, `Departments` (tabel), dan `SPC History` (`10`/halaman, dengan proteksi respons kedaluwarsa), memperbaiki nama query parameter (`isoStandardId`/`departmentId`, `categoryName`, `statusName`), mengalihkan `AuditChecklistPage` ke `/findings/by-session/:sessionId`, dan membatasi fallback `/users` di `users_api.ts` hanya untuk error `404`.
7. **Penyelarasan BE/Mobile Lanjutan, `getAllPages()`, & Pembersihan Repo (`2026-12-04`):**
   - Menambahkan `getAllPages()` (`pageSize = 100` bertahap + deduplikasi `id`) di `pagination.ts` serta menerapkannya pada `Users`, `Checklist Templates` (+ opsi `Departments`/`ISO Standards`), `Findings`, `CAPA`, dan `Audits` selaras Mobile `ead2b1b`.
   - Memperbaiki payload edit template checklist (`isoStandardId`/`departmentId`) dan menghapus fungsi mati `createChecklist`/`updateChecklist` di `checklist_api.ts`.
   - Membatasi unggah foto profil lokal ke **PNG/JPEG** (`ChangePhotoModal`) serta konversi blob URL/Drive non-PNG/JPEG via canvas agar sesuai `SkiaSharp` Backend.
   - Menyelaraskan urutan `use_audit_plans.ts` dengan Mobile `27a2a2e` (belum selesai di atas selesai, overdue paling atas, `completedAt ?? scheduledDate` ascending + tie-breaker judul).
   - Menambahkan badge **Category** dinamis & **Clause Reference** di `FindingDetailPage`, menambahkan field **Clause Reference** (editable saat manual / terkunci saat terhubung checklist) + tipe `checklistItemId` & 4 translasi error BE `2c81281` di `FindingFormPage`, `findings_api.ts`, dan `axios_instance.ts`.
   - Menghapus fallback `http://localhost:5146` di `file_url.ts`, memuat opsi Time Zone dinamis berbahasa Inggris serta menampilkan error delete `409` di `SystemConfigurationPage`, melokalkan sisa teks browser (`date_picker.tsx`, `LandingPage.tsx`) ke English, dan menghapus 11 skrip bantu lama (`fetch_html.js`, `refactor_routes.cjs`, `update_titles.py`, `scratch/*`).
8. **Sinkronisasi Operasional BE `189f4c0` & Mobile `3ac376d` (`2026-12-06`):**
   - Memprioritaskan template checklist dengan `itemCount > 0` pada pencocokan otomatis & daftar pilihan manual di `use_audit_checklist.ts` (selaras Mobile `3ac376d`).
   - Mengunci tombol tutup `X` & textarea `AuditSummaryModal` saat proses simpan (`saving`) dan menambahkan translasi `'filter audit tidak valid'` ke `INDO_ERROR_MAP` di `axios_instance.ts`.
   - Mengaktifkan mode operasional Backend (`operational: true`) pada `CapaPage` (`Open`/`In Progress` di atas `Closed`, urut `Deadline ASC`, `Closed > 24 jam` disembunyikan) dan `FindingsPage` (menyembunyikan temuan dengan CAPA `Closed > 24 jam` + urutan `categoryRank` & `foundAt` terbaru), serta menambah opsi `operational`/`filter` di `audit_plan_api.ts` sambil menjaga daftar kalender penuh di `use_audit_plans.ts`.
9. **Konsolidasi API Config, Lazy Code Splitting, Deduplikasi Request, Evidence Report & Penyelarasan Penuh (`2026-12-06` — FE `f35322d`, BE `71d107f`, Mobile `2c1767a`):**
   - **Konsolidasi Konfigurasi API (`7c8367f`):** Menyatukan resolusi base URL ke `src/shared/api/api_config.ts` (`VITE_API_BASE_URL || '/api'`), menyederhanakan `.env.example`, menghapus variabel failover sekunder (`VITE_API_BASE_URL_PRIORITAS`/`_SECOND`), mengeraskan batas halaman di `findings_page.tsx`, serta menambahkan unit test `file_url.test.mjs`, `pagination.test.mjs`, dan `axios_instance.test.mjs`.
   - **Lokalisasi Pesan & Aktivitas Terpusat (`c3992f9`):** Memusatkan pemetaan error/sukses (termasuk payload string polos) serta deskripsi aktivitas di `src/shared/utils/backend_text.ts` (`translateBackendMessage`, `translateActivityDescription`) + test `backend_text.test.mjs`.
   - **Refaktor State, Hooks & Zero Lint Warnings (`52376dd`, `4f7ef61`):** Memecah modul `RoleContext` (`use_role.ts`, `role_session.ts`, `role_context_value.ts`), memperkenalkan `InFlightRequests` (`in_flight_requests.ts`) untuk deduplikasi data referensi, `useAsyncResource` (`use_async_resource.ts`), pembersihan blob URL kamera di `ChangePhotoModal`, serta membersihkan seluruh warning `oxlint` menjadi `0 warnings and 0 errors` (`171 files`).
   - **Route Code Splitting & Pagination Terstruktur (`4f7ef61`):** Memecah seluruh halaman via `React.lazy()` (`src/routes/lazy_pages.tsx`) sehingga nol chunk `> 500 kB` (`CartesianChart` `340.35 kB`, `index` `306.06 kB`); menerapkan *server-side operational pagination* (`10`/halaman, `?operational=true`) pada `FindingsPage`, `CapaPage`, dan `AuditsPage` (`All Audits`, `Priority`, `Overdue`), serta pagination `8`/halaman & prioritas `Completed` pada `AuditReport` Dashboard (`audit_report.tsx`).
   - **Evidence Pass/Fail & Paritas BE/Mobile (`f35322d`):** Menambahkan tombol **Add Finding Evidence** & pratinjau inline pada item `Fail` di `ChecklistItemCard`, menambahkan pratinjau inline evidence `Pass` & `Fail` di `AuditReportPreviewPage` via `report_evidence.ts` (batch maks `6` request, dukungan `View PDF`, dan banner `Retry`), tersinkronisasi dengan BE `71d107f` (pelacakan `ClosedAt` retensi 24 jam CAPA `?operational=true`, `SaveBatch`/PDF SHA-256 fingerprint atomic, JWT reporter fallback) dan Mobile `2c1767a` (`3.3.0+13`).

---

## 5. Known Issues & Limitations (Sisi Frontend)

| No | Area | Keterbatasan / Status Aktual | Dampak / Workaround |
|---|---|---|---|
| 1 | **Add User di Admin Panel (`users_page.tsx`)** | Tombol & modal **Add User** dikomentari sementara sesuai keputusan penjadwalan ke sprint berikutnya. | Pembuatan akun baru (`QualityManager` / `AuditorInternal`) dilakukan melalui halaman `/signup` + verifikasi OTP email. |
| 2 | **Filter Findings vs Bunyi Backlog Awal** | Backlog awal menuliskan filter *Status*; implementasi terakhir disesuaikan dengan Mobile menjadi **filter Kategori dinamis dari Backend**. | Badge status tetap tampil di kartu finding & detail. Jika di kemudian hari dibutuhkan filter status bersamaan, tinggal menambahkan dropdown/chip kedua pada `findings_page.tsx`. |
| 3 | **Sumber Data Audit Trail Admin (`recent_changes` & `users_activity`)** | Mengonsumsi field `recentChanges` dan `recentActivities` dari endpoint tunggal `/admin/dashboard`. | Jumlah riwayat dan field user bergantung pada kapasitas & skema yang dikembalikan endpoint tersebut dari Backend. |
| 4 | **User Overview Metrics (`user_overview_page.tsx`)** | Apabila Backend belum menyediakan data kalkulasi KPI spesifik per-user di endpoint tersebut, kartu menampilkan angka default `0` / `Target: 90%` fallback. | Siap disambungkan begitu endpoint KPI per-user tersedia di Backend. |
| 5 | **Pagination Server-Side vs Kalender & Master Kecil** | Halaman operasional (`Audits` tab `All Audits`/`Priority`/`Overdue`, `Findings`, `CAPA` `10`/halaman, `SPC History` `10`/halaman, `AuditReport` Dashboard `8`/halaman) dan tabel Admin (`7`/halaman) sudah terpaginasi penuh; sementara `Users`, `Checklist Templates`, dan titik kalender penuh `AuditsPage` memakai `getAllPages()` (`pageSize = 100` + dedup `id`). | Optimal dan aman terhadap batas `maxPageSize = 100`; jika user/template membesar ke ribuan baris, filter pencarian email `/admin/users` dapat dipindah ke Backend. |
| 6 | **Ukuran Bundle Vite *(Resolved v1.2.0)*** | Sebelumnya single chunk `> 500 kB`; kini terpecah via `React.lazy()` (`src/routes/lazy_pages.tsx`) dengan chunk terbesar `CartesianChart` `340.35 kB` (`gzip: 99.10 kB`) dan `index` `306.06 kB` (`gzip: 96.70 kB`). | Sudah teratasi (`0` peringatan ukuran chunk pada `npm run build`). |
| 7 | **Automated Test Suite *(Sebagian Aktif v1.2.0)*** | Sudah tersedia **35 unit/module tests** terotomatisasi pada `frontend/tests/*.test.mjs` (`npm test` -> `35/35` pass), namun E2E browser otomatis (Playwright) belum terpasang. | Logika API/helper/evidence teruji otomatis setiap perubahan; skenario UI `TC-WEB-*` tetap diverifikasi via QA/UAT browser. |

---

## 6. Future Development Recommendations

1. **Pertahankan Code Splitting (`lazy_pages.tsx`):** Pertahankan pemisahan route via `React.lazy()` saat menambah modul atau pustaka grafik baru agar ukuran chunk awal tetap `< 500 kB`.
2. **Aktifkan Fitur Add User Admin:** Sinkronkan alur verifikasi/aktivasi pembuatan akun internal dari Admin pada sprint berikutnya bersama Backend.
3. **Tambahkan Filter Gabungan Findings (Opsional):** Jika dibutuhkan pengguna Web, pertimbangkan menyediakan filter **Kategori** dan **Status** secara berdampingan di `/findings`.
4. **Perluas ke E2E Browser Testing:** Lengkapi 35 unit/module test (`tests/*.test.mjs`) yang sudah berjalan dengan **Playwright** untuk mengotomatisasi regresi skenario browser `TC-WEB-*`.

---

## 7. Handover Checklist (Porsi Frontend Web)

- [x] Source code Frontend lengkap berada di repositori Git (`frontend/`, branch `develop` / `main`).
- [x] Seluruh verifikasi otomatis lolos: `npm test` (`35/35` pass), `npm run lint` (`0 warnings and 0 errors` pada `171` file), dan `npm run build` (`tsc -b && vite build` -> exit code `0`, `2638` modules tanpa chunk `> 500 kB`).
- [x] Template konfigurasi tanpa credential tersedia di [frontend/.env.example](../.env.example) serta didokumentasikan pada Dokumen 04 & 12.
- [x] Dokumentasi Teknis Frontend (Dokumen 04) dalam format Markdown tersedia di GitHub (`frontend/docs/`).
- [x] Draft End-User Documentation Web (Dokumen 09) tersedia untuk dilengkapi screenshot oleh UI/UX dan diekspor menjadi PDF ke Google Drive.
- [x] Kontribusi SRS (Dok 01), System Architecture (Dok 02), Testing Matrix (Dok 11), dan Deployment & Handover (Dok 12) siap digabungkan ke dokumen induk tim.
- [ ] Eksekusi pengujian manual browser / UAT untuk mengisi kolom `Actual Result` dan bukti screenshot pada Dokumen 11 (status test case `TC-WEB-*` saat ini jujur `Not Tested`).
- [ ] Penyerahan akses repositori GitHub (`qualitrack04-cpu/frontend`), domain/hosting Web produksi (oleh penanggung jawab infrastruktur/tim), dan penyisipan screenshot UI final pada PDF End-User Manual bersama UI/UX.

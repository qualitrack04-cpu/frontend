# Kontribusi Frontend untuk SRS (Dokumen 01) — QualiTrack

| Atribut | Detail |
|---|---|
| **Dokumen Induk** | 01 / Software Requirements Specification (SRS) *(PIC: Seluruh tim — Format akhir PDF)* |
| **Bagian** | Spesifikasi Kebutuhan Platform Web (Frontend) |
| **PIC Bagian Ini** | Frontend Developer (Habib) |
| **Versi / Tanggal** | `1.2.0` — `2026-12-06` |

> Dokumen ini berisi bahan porsi **Web Frontend** untuk digabungkan ke dokumen induk **01 - Software Requirements Specification (SRS)** bersama kontribusi Backend dan Mobile.

---

## 1. Product Overview (Sisi Web)

Platform Web **QualiTrack** menyediakan antarmuka browser (*Single Page Application*) untuk:
1. Halaman publik (**Landing Page**) berisi pengenalan produk, video demo, alur kerja, informasi tim, dan tautan akses masuk/mobile.
2. Portal **Quality Manager & Auditor Internal** untuk manajemen audit ISO (*Audit Plan* + kalender bulanan), pelaksanaan *Audit Checklist*, pencatatan *Findings*, tindak lanjut *CAPA*, pengunduhan laporan PDF, serta *SPC Analysis*.
3. Portal **Admin** untuk manajemen master data (*Users*, *ISO Standards*, *Departments*, *Checklist Templates*, *SPC Units*), *System Configuration*, *Recent Changes*, dan *Users' Activity*.

---

## 2. User Characteristics, Roles & Permissions (Web)

| Role | Deskripsi | Hak Akses Web |
|---|---|---|
| **Admin** | Pengelola sistem dan master data | Akses CRUD *ISO Standards*, *Departments*, *Checklist Templates*, *SPC Units*, *System Configuration*; baca/edit/nonaktifkan *Users*; lihat *Recent Changes* & *Users' Activity*; kelola *Profile*; serta rute operasional sesuai guard di `router.tsx`. |
| **Quality Manager** | Pengelola perencanaan & pengawasan mutu | Akses *Dashboard* non-admin, buat/edit/hapus *Audit Plan*, lihat kalender audit, jalankan checklist & buat laporan, buat/edit *Findings*, buat *CAPA*, jalankan *SPC Analysis*, lihat/edit *Profile* (tanpa kartu KPI pribadi). |
| **Auditor Internal** | Pelaksana audit & pencatat temuan | Akses *Dashboard* non-admin, jalankan *Audit Checklist* **hanya untuk jadwal audit yang ditugaskan kepadanya** dan belum selesai, buat/edit *Findings*, buat *CAPA*, jalankan *SPC Analysis*, lihat/edit *Profile* lengkap dengan KPI pribadi. |
| **Auditee** | Pelaksana tindak lanjut di lapangan | **Tidak diizinkan masuk ke platform Web** (ditolak di `use_auth.ts`; diarahkan menggunakan QualiTrack Mobile). |

---

## 3. Functional Requirements (FR — Web Frontend)

| ID | Fitur | Kebutuhan Fungsional Terimplementasi |
|---|---|---|
| **FR-WEB-01** | **Landing Page** | Menampilkan navigasi anchor (`Home`, `About`, `Features`, `Flow`, `Team`), video demo *autoplay muted*, kursor custom standar ber-branding QualiTrack dengan adaptasi interaksi & fallback aksesibilitas (`landing.css`). |
| **FR-WEB-02** | **Autentikasi & OTP** | Mendukung Sign In, Sign Up (khusus `AuditorInternal` dan `QualityManager`), Verifikasi OTP 4 digit (cooldown 60 detik), Lupa Password, Reset Password, serta pemblokiran login `Auditee` di Web. |
| **FR-WEB-03** | **Session & Role Sync** | Menyinkronkan perubahan login/logout seketika ke UI (`AdminDashboard` vs Non-Admin) tanpa reload `F5`, serta mendeteksi ketidaksesuaian role JWT terhadap profil server (`reason=role-changed`). |
| **FR-WEB-04** | **Dashboard Non-Admin** | Menampilkan grafik *Quality Trend* (`3/6/12 Month`), *Upcoming Audits* + tautan `Calendar View ->`, *Summary Card*, *Compliance Score* per departemen aktif, serta daftar kartu *Audit Report* bulan berjalan (urut *Completed* paling atas dengan pagination 8 kartu/halaman). |
| **FR-WEB-05** | **Dashboard Admin** | Menampilkan 5 kartu ringkasan master data (*Users*, *ISO Standards*, *Departments*, *Active Templates*, *SPC Units*) serta pratinjau *Users' Activity* dan *Recent Changes*. |
| **FR-WEB-06** | **Audit Plan & Kalender** | Menampilkan kalender bulanan *full-width* (`MON–SUN`) dengan indikator warna departemen dinamis, filter tanggal (*Showing audits on ...*), tab `All Audits`/`Priority`/`Overdue` dengan *server-side operational pagination* (`10`/halaman), status `Overdue`/`Priority`/`Completed`, serta Create/Edit/Delete untuk `Admin`/`QualityManager`. |
| **FR-WEB-07** | **Audit Checklist & Report** | Memilih template (memprioritaskan `itemCount > 0`), menandai item `Pass`/`Fail`, mengunggah & mempratinjau foto/PDF evidence pada item `Pass` maupun `Fail` (*Add Finding Evidence*), melaporkan Finding tertaut, mengisi `AuditSummaryModal` saat 100%, serta membuka *Audit Report Preview* (dengan pratinjau inline evidence `Pass`/`Fail`, fallback tombol `Retry`, dan ekspor PDF tersinkronisasi *fingerprint SHA-256* Backend). |
| **FR-WEB-08** | **Findings** | Menampilkan daftar temuan operasional (`?operational=true`, terurut `Major NC` -> `Minor NC` dengan *server-side pagination* `10`/halaman, menyembunyikan temuan ber-CAPA `Closed > 24 jam`), badge status (`Open`, `In Progress`, `Closed`), tanggal terformat konsisten, **filter chip kategori dinamis dari Backend**, badge **Category** & **Clause Reference** di detail, serta form tambah/edit + unggah foto bukti. |
| **FR-WEB-09** | **CAPA** | Menampilkan daftar CAPA operasional (`?operational=true` dengan *server-side pagination* `10`/halaman dan pelacakan retensi `24 jam` berbasis `ClosedAt`), warna kategori temuan, ubah status langsung dari badge (dengan *optimistic rollback* jika gagal), form *Create CAPA* (`/capa/new` untuk non-Auditee), dan halaman detail tertaut ke Finding (log aksi terlokalisasi English). |
| **FR-WEB-10** | **SPC Analysis** | Mengunggah Excel (`.xlsx`/`.xls`, maks `10 MB`), memilih unit aktif dari BE, validasi `LSL < USL`, menampilkan `Mean`, `Std Dev`, `UCL`, `LCL`, `Cp`, `Cpk`, *Control Chart*, serta *History* dengan filter status & periode. |
| **FR-WEB-11** | **Master Data Admin** | Mengelola *Users* (search, filter role/status, edit, nonaktifkan — tombol Add User dipending), *ISO Standards* (CRUD + toggle aktif), *Departments* (CRUD + warna HEX + logo), *Checklist Templates* (CRUD kustom + proteksi `System/Locked`), dan *SPC Units* (CRUD + simbol). |
| **FR-WEB-12** | **System Configuration** | Mengatur Time Zone dinamis dari Backend (`WIB`/`WITA`/`WIT`), 4 pilihan Date Format (`DD MMM YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`, `DD-MM-YYYY`), CRUD *Findings Category* + warna HEX, CRUD *CAPA Statuses* + warna HEX + urutan, serta penahanan baris & tampilan error saat hapus ditolak `409 Conflict`. |
| **FR-WEB-13** | **Audit Trail Admin** | *Recent Changes* (search, filter modul, filter kalender 2 tanggal Senin–Minggu) dan *Users' Activity* + *User Overview* dengan pagination 7 item/halaman. |
| **FR-WEB-14** | **Profile & Password** | Melihat profil sesuai role (`Admin` & `QualityManager` tanpa kartu KPI; `AuditorInternal` dengan KPI & aktivitas), edit nama/foto profil (*staging* sebelum *Save Changes*, format unggah lokal PNG/JPEG maks 5 MB), serta ubah password sesuai kebijakan keamanan 8 karakter. |

---

## 4. Non-Functional Requirements (Web)

- **Keamanan:** Semua route internal wajib melewati `ProtectedRoute` + `RoleRoute`; password divalidasi minimal 8 karakter (huruf besar, kecil, angka, simbol); endpoint non-publik mengirim `Authorization: Bearer <token>`; `Auditee` diblokir pada sisi klien.
- **Usability & Konsistensi:** Format tanggal disentralisasi di `date_utils.ts` (default `dd MMM yyyy`, contoh `27 Aug 2026`); pesan error/sukses maupun deskripsi log aktivitas berbahasa Indonesia dari API diterjemahkan ke bahasa Inggris secara terpusat melalui `shared/utils/backend_text.ts` (`translateBackendMessage` & `translateActivityDescription`).
- **Aksesibilitas & Device Adaptation:** Kursor custom pada Landing Page hanya diterapkan pada perangkat pointer presisi (`@media (hover: hover) and (pointer: fine)`) dan otomatis kembali ke kursor sistem saat `@media (forced-colors: active)`.
- **Kesegaran Data & Efisiensi Request:** Setiap request `GET` di SPA menyertakan `Cache-Control: no-cache, no-store, must-revalidate` dan parameter anti-cache `_cacheBusted` untuk mencegah *stale cache*, serta *in-flight deduplication* (`InFlightRequests`) untuk data referensi bersama.

---

## 5. Business Rules & System Constraints (Web)

1. Hanya role `Admin` dan `QualityManager` yang dapat membuat/mengedit/menghapus Audit Plan (`/audits/new`, `/audits/:planId/edit`).
2. `AuditorInternal` hanya dapat menjalankan *Audit Checklist* pada jadwal di mana `schedule.auditorName` cocok dengan `fullName` miliknya dan audit belum selesai.
3. Template checklist bertanda `isSystemTemplate` dikunci (*Locked*) di UI Admin agar tidak memicu error modifikasi/hapus dari Backend.
4. Pada User Management, akun `Admin` disaring agar tidak dimodifikasi dari tabel umum, dan fitur tambah user dari panel Admin ditangguhkan sementara ke sprint berikutnya.
5. Di halaman `CAPA`, hak pembuatan form dibatasi oleh `RoleRoute` untuk `Admin`, `QualityManager`, dan `AuditorInternal` (`Auditee` ditolak); perubahan status CAPA tetap divalidasi oleh otorisasi Backend.

---

## 6. Acceptance Criteria (Web — Selaras Implementasi Final)

- [x] Pengguna dapat membuka Landing Page dengan kursor standar ber-branding QualiTrack dan fallback OS pada perangkat sentuh/high-contrast.
- [x] Admin yang login langsung diarahkan ke Dashboard Admin & Sidebar Admin tanpa refresh manual (`F5`).
- [x] Seluruh tanggal tampilan kartu, detail, laporan, dan tabel terformat ramah manusia melalui `date_utils.ts`.
- [x] Halaman `/audits` menampilkan kalender bulanan *full-width* beserta indikator departemen BE dan daftar kartu audit di bawahnya.
- [x] Halaman `/findings` menyaring daftar temuan menggunakan chip kategori aktif dari Backend (`Major NC`, `Minor NC`, dll.) selaras dengan Mobile, memakai pagination server-side operasional (`10`/halaman), serta tetap menampilkan status tiap item di kartunya.
- [x] Aplikasi lulus seluruh suite test otomatis (`npm test`: `35/35` pass), pemeriksaan linter tanpa error/warning (`npm run lint`: `0 warnings, 0 errors`), kompilasi TypeScript, dan production build Vite ter-split via `React.lazy()` (`npm run build`: nol chunk > `500 kB`).

---

## 7. Glossary (Istilah Domain Web)

| Istilah | Pengertian |
|---|---|
| **QMS** | *Quality Management System* — sistem pengelolaan mutu organisasi. |
| **Audit Plan & Schedule** | Rencana audit ISO beserta jadwal departemen dan auditor yang ditugaskan. |
| **Finding** | Catatan temuan ketidaksesuaian atau observasi saat pelaksanaan audit (`Major NC`, `Minor NC`, `OFI`, dll.). |
| **CAPA** | *Corrective and Preventive Action* — rencana dan pelaksanaan tindakan perbaikan & pencegahan atas Finding. |
| **SPC** | *Statistical Process Control* — analisis kapabilitas proses produksi menggunakan batas `LSL`/`USL` serta nilai `Cp`/`Cpk`. |
| **SPA** | *Single Page Application* — pola aplikasi web React yang berpindah halaman di sisi browser tanpa reload penuh. |

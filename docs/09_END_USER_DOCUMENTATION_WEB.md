# End-User Documentation (Web) — QualiTrack

| Atribut | Detail |
|---|---|
| **Nama Aplikasi** | QualiTrack — Sistem Manajemen Mutu (Web Platform) |
| **Dokumen** | 09 / End-User Documentation (Web) |
| **PIC Penyusun** | Frontend (Habib), dibantu UI/UX *(untuk finalisasi screenshot & anotasi visual sebelum ekspor PDF)* |
| **Target Pembaca** | Pengguna Akhir (Admin, Quality Manager, Auditor Internal) & Stakeholder |
| **Versi Dokumen** | `1.2.0` |
| **Tanggal Pembaruan** | `2026-12-06` |
| **Format Akhir** | PDF — disusun dari sumber Markdown ini agar siap di-layout / ekspor ke PDF dan disimpan di Google Drive |

> **Catatan Penyimpanan & Visual:**  
> Dokumen ini ditulis dengan bahasa nonteknis untuk pengguna Web. Setiap fitur menyertakan **slot `[SCREENSHOT PLACEHOLDER]` dan daftar penanda (callout)** agar tim UI/UX dapat menempelkan tangkapan layar beranotasi sebelum menerbitkan versi PDF final.

---

## Riwayat Revisi

| Versi | Tanggal | Penyusun | Ringkasan Perubahan |
|---|---|---|---|
| `1.0.0` | `2026-12-02` | Habib (PIC Frontend) | Penyusunan lengkap panduan pengguna Web mencakup 16 topik standar panduan dan seluruh fitur operasional aktual (Landing Page, Audits, Findings, CAPA, Admin Logs). |
| `1.1.0` | `2026-12-04` | Habib (PIC Frontend) | Penambahan info detail Category & Clause Reference di Finding Detail, aturan format foto profil PNG/JPEG, label Time Zone bahasa Inggris di System Configuration, dan pesan penolakan hapus kategori/status yang masih dipakai. |
| `1.2.0` | `2026-12-06` | Habib (PIC Frontend) | Penambahan panduan tab **Overdue** & pagination di `/audits`, tombol **Add Finding Evidence** pada item checklist `Fail`, pratinjau evidence inline (`Pass`/`Fail`, `View PDF`, `Retry`) di checklist & *Audit Report Preview*, pagination kartu *Audit Report* (`8`/halaman) di Dashboard, serta info pagination & penyaringan operasional 24 jam pada *Findings* dan *CAPA*. |

---

## Daftar Isi

1. [Introduction](#1-introduction)
2. [Getting Started](#2-getting-started)
3. [User Roles](#3-user-roles)
4. [Login, Sign Up & Logout](#4-login-sign-up--logout)
5. [Dashboard](#5-dashboard)
6. [Audits (Audit Plan, Kalender, Checklist & Report)](#6-audits-audit-plan-kalender-checklist--report)
7. [Findings (Temuan Audit)](#7-findings-temuan-audit)
8. [CAPA (Corrective and Preventive Action)](#8-capa-corrective-and-preventive-action)
9. [User Management (Khusus Admin)](#9-user-management-khusus-admin)
10. [ISO Standards Management (Khusus Admin)](#10-iso-standards-management-khusus-admin)
11. [Departments Management (Khusus Admin)](#11-departments-management-khusus-admin)
12. [Checklist Template Management (Khusus Admin)](#12-checklist-template-management-khusus-admin)
13. [SPC Unit Management (Khusus Admin)](#13-spc-unit-management-khusus-admin)
14. [SPC Analysis & Analyses History](#14-spc-analysis--analyses-history)
15. [System Configuration (Khusus Admin)](#15-system-configuration-khusus-admin)
16. [Recent Changes & Users' Activity (Khusus Admin)](#16-recent-changes--users-activity-khusus-admin)
17. [Profile & Pengaturan Akun Pribadi](#17-profile--pengaturan-akun-pribadi)
18. [Frequently Asked Questions (FAQ)](#18-frequently-asked-questions-faq)
19. [Troubleshooting](#19-troubleshooting)
20. [Technical Support](#20-technical-support)

---

## 1. Introduction

**QualiTrack Web** adalah aplikasi web untuk membantu organisasi mengelola mutu, audit internal berbasis standar ISO, pencatatan temuan (*Findings*), tindak lanjut perbaikan (*CAPA*), dan pemantauan kestabilan proses produksi melalui *Statistical Process Control* (**SPC Analysis**).

Aplikasi web digunakan oleh tim manajemen, auditor, serta administrator sistem, sementara personel lini (*Auditee*) menggunakan aplikasi **QualiTrack Mobile**.

---

## 2. Getting Started

### Kebutuhan Browser & Perangkat
- **Perangkat:** Laptop/PC (direkomendasikan), atau tablet dengan browser modern.
- **Browser yang didukung:** Google Chrome, Microsoft Edge, Mozilla Firefox, atau Safari versi terbaru.
- **Koneksi:** Akses jaringan ke URL aplikasi Web dan server API QualiTrack yang aktif.

### Mengakses Aplikasi & Landing Page
- **Nama Fitur:** Landing Page
- **Deskripsi & Tujuan:** Halaman pengenalan publik sebelum masuk ke sistem. Memuat ringkasan sistem, video demo fitur, alur kerja, informasi tim, serta tautan unduh aplikasi Mobile dan tombol masuk.
- **Hak Akses:** Publik (tanpa login).
- **Langkah Penggunaan:**
  1. Buka alamat domain QualiTrack Web di browser (`/`).
  2. Gunakan navigasi atas untuk berpindah antar bagian (*Home*, *About*, *Features*, *Flow*, *Team*), atau klik **Sign in** / **Sign up** di pojok kanan atas.
- **Expected Result:** Halaman pengenalan tampil responsif, video demo dapat diputar, dan tombol **Sign in** membuka halaman masuk akun.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Landing Page beserta penanda tombol Sign in & Sign up di pojok kanan atas]`

---

## 3. User Roles

| Role | Akses Web | Menu Utama yang Tersedia |
|---|---|---|
| **Admin** | Ya | Dashboard Admin, Users, ISO Standards, Departments, Checklist Templates, SPC Units, System Configuration, Profile, serta halaman Recent Changes & Users' Activity (dari Dashboard). |
| **Quality Manager** | Ya | Dashboard, **+ New Audit**, Audits (termasuk create/edit/delete audit plan), Findings, CAPA, SPC Analysis, Profile. |
| **Auditor Internal** | Ya | Dashboard, Audits (menjalankan checklist untuk audit yang ditugaskan kepadanya), Findings, CAPA, SPC Analysis, Profile. |
| **Auditee** | **Tidak** *(Khusus Mobile)* | Tidak diperbolehkan login ke platform Web; aktivitas Auditee dikerjakan lewat aplikasi Mobile. |

---

## 4. Login, Sign Up & Logout

### 4.1 Sign In (Masuk Akun)
- **Deskripsi & Tujuan:** Memverifikasi identitas pengguna untuk membuka fitur sesuai role masing-masing.
- **Hak Akses:** Admin, Quality Manager, Auditor Internal.
- **Prasyarat:** Akun sudah terdaftar, berstatus aktif, dan email sudah diverifikasi OTP.
- **Langkah Penggunaan:**
  1. Buka halaman `/login` atau klik **Sign in** dari Landing Page.
  2. Masukkan **Email** dan **Password** Anda (klik ikon mata jika ingin melihat karakter password).
  3. Klik tombol **SIGN IN**.
- **Expected Result:** Pengguna diarahkan langsung ke halaman **Dashboard** yang sesuai dengan rolenya (Admin melihat Dashboard Admin; Quality Manager & Auditor Internal melihat Dashboard Operasional).
- **Catatan:** Jika akun Anda ber-role *Auditee*, sistem menampilkan peringatan bahwa role *Auditee* tidak diizinkan masuk ke platform Web. Jika role akun baru saja diubah Admin saat sesi aktif, sistem akan meminta login ulang dengan pesan pemberitahuan perubahan role.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Form Sign In dengan penanda field Email, Password, tautan Forgot Password?, dan tombol SIGN IN]`

### 4.2 Sign Up & Verifikasi OTP
- **Deskripsi & Tujuan:** Mendaftarkan akun baru untuk role *Auditor Internal* atau *Quality Manager* dan mengonfirmasi kepemilikan email.
- **Hak Akses:** Pengguna baru non-Admin (`AuditorInternal` / `QualityManager`).
- **Prasyarat:** Alamat email aktif untuk menerima kode OTP 4 digit.
- **Langkah Penggunaan:**
  1. Pada halaman Sign In, klik **SIGN UP** (atau buka `/signup`).
  2. Isi **Full Name** (maksimal 60 karakter), **Email**, pilih **Role**, lalu masukkan **Password** & konfirmasi password (minimal 8 karakter berisi huruf besar, huruf kecil, angka, dan karakter spesial).
  3. Klik daftar dan masukkan **4 digit kode OTP** yang dikirim ke email di halaman Verifikasi OTP (`/verify-otp`). Jika belum masuk setelah 60 detik, gunakan opsi kirim ulang OTP.
- **Expected Result:** Email terverifikasi dan akun dapat digunakan untuk **Sign In**.

### 4.3 Lupa Password (*Forgot Password*)
- **Langkah Penggunaan:** Klik **Forgot Password?** di halaman `/login` -> masukkan email terdaftar -> klik **SEND OTP CODE** -> verifikasi 4 digit OTP -> buat password baru di halaman Reset Password.

### 4.4 Logout (Keluar)
- **Langkah Penggunaan:**
  1. Klik tombol **Logout** di bagian paling bawah sidebar kiri.
  2. Pada kotak konfirmasi *"Are you sure you want to logout?..."*, klik tombol merah **Logout**.
- **Expected Result:** Sesi berakhir dan browser kembali ke halaman **Sign In**.

---

## 5. Dashboard

### 5.1 Dashboard Non-Admin (Quality Manager & Auditor Internal)
- **Deskripsi & Tujuan:** Menampilkan ringkasan kinerja mutu, jadwal audit mendatang, status CAPA, tingkat kepatuhan per departemen, dan laporan audit bulan berjalan.
- **Hak Akses:** Quality Manager, Auditor Internal.
- **Prasyarat:** Sudah login.
- **Bagian yang Ditampilkan:**
  1. **Quality Trend:** Grafik area tren skor mutu dengan filter rentang `3 Month`, `6 Month`, atau `12 Month`, beserta persentase perubahan dibanding bulan sebelumnya.
  2. **Upcoming Audits:** Daftar jadwal audit mendatang pada bulan berjalan yang belum selesai, disertai tombol **Calendar View →** untuk langsung membuka tampilan kalender penuh di menu Audits.
  3. **Summary Card:** 4 kartu metrik ringkas: *Active Audit*, *Total CAPA*, *CAPA Open*, dan *CAPA Overdue*.
  4. **Compliance Score:** Skor kepatuhan per departemen yang aktif beserta rata-rata *Overall*.
  5. **Audit Report:** Kartu laporan audit bulan ini yang memiliki tombol **Download** (PDF) dan **View Report**, diurutkan dengan jadwal **Completed** di posisi teratas dan dilengkapi pagination (`8` kartu per halaman).
- **Expected Result:** Seluruh metrik, grafik, dan laporan termuat sesuai data departemen & audit aktif.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Dashboard Non-Admin — tandai area Quality Trend, tombol Calendar View ->, Summary Card, Compliance Score, dan Audit Report]`

### 5.2 Dashboard Admin
- **Deskripsi & Tujuan:** Memantau ringkasan jumlah master data dan aktivitas terbaru sistem secara cepat.
- **Hak Akses:** Admin.
- **Bagian yang Ditampilkan:**
  1. **Summary Cards (5 Kartu):** *Total Users*, *Total ISO Standards*, *Total Departments*, *Active Templates*, dan *Total SPC Units*.
  2. **Users' Activity Preview:** Cuplikan aktivitas terbaru pengguna operasional + tautan melihat daftar lengkap (`/users-activity`).
  3. **Recent Changes Preview:** Cuplikan riwayat perubahan konfigurasi oleh Admin + tautan melihat daftar lengkap (`/recent-changes`).
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Dashboard Admin — tandai 5 kartu metrik master data, tabel Users' Activity, dan tabel Recent Changes]`

---

## 6. Audits (Audit Plan, Kalender, Checklist & Report)

### 6.1 Audit Plan & Kalender Bulanan
- **Deskripsi & Tujuan:** Melihat seluruh jadwal audit dalam format kalender bulanan agar mudah dipantau per hari/departemen, serta memfilter daftar audit di bawahnya.
- **Hak Akses:** Quality Manager, Auditor Internal *(hanya untuk melihat & menjalankan audit yang ditugaskan)*, serta Admin.
- **Langkah Penggunaan:**
  1. Klik menu **Audits** di sidebar kiri.
  2. Gunakan tombol panah `<` / `>` atau **Today** pada kalender bulanan di bagian atas untuk berpindah bulan. Titik berwarna pada tanggal menandakan departemen yang memiliki jadwal audit.
  3. Klik tanggal tertentu pada kalender untuk memfilter kartu audit di bawahnya pada tanggal tersebut (muncul label *"Showing audits on ..."* dengan tombol `×` untuk menghapus filter tanggal).
  4. Gunakan tab **All Audits**, **Priority**, atau **Overdue** untuk menyaring daftar kartu audit operasional (terpaginasi `10` item per halaman saat mode tab).
- **Expected Result:** Kalender menampilkan jadwal harian secara utuh dan daftar kartu audit tersaring sesuai tab/tanggal pilihan.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Audit Plan (/audits) dengan Kalender Bulanan Full-Width, Legend Departemen, Tab All Audits/Priority, dan Kartu Audit]`

### 6.2 Membuat & Mengelola Audit Plan
- **Hak Akses:** Admin & Quality Manager (tombol **+ New Audit** di sidebar, serta ikon pensil/tempat sampah pada kartu audit yang belum selesai).
- **Langkah Penggunaan:**
  1. Klik **+ New Audit** (membuka `/audits/new`).
  2. Isi **Audit Title** (maks 200 karakter), pilih **Lead Auditor**, pilih **Department**, tentukan **Scheduled Date** lewat pemilih tanggal, pilih **Checklist Template**, atur opsi **Priority** jika perlu, dan lengkapi deskripsi ruang lingkup.
  3. Klik simpan.
- **Expected Result:** Audit plan baru muncul pada daftar Audits dan titik indikator tanggal muncul pada Kalender Audit.

### 6.3 Menjalankan Audit Checklist
- **Hak Akses:** Quality Manager, Admin, atau **Auditor Internal yang namanya ditugaskan** pada jadwal tersebut (untuk Auditee dan Auditor lain yang tidak ditugaskan, tombol *Audit Checklist* dinonaktifkan).
- **Langkah Penggunaan:**
  1. Pada kartu audit yang belum selesai, klik **Audit Checklist**.
  2. Jika sesi belum dimulai, pilih **Checklist Template** yang sesuai.
  3. Tandai status setiap item checklist (**Pass** / **Fail**). Untuk item **Pass**, unggah foto/PDF bukti lewat **Add Evidence**; untuk item **Fail**, simpan penjelasan temuan terlebih dahulu lalu gunakan **Add Finding Evidence** bila perlu melampirkan foto bukti temuan (pratinjau atau **View PDF** langsung tampil di kartu item).
  4. Setelah seluruh item selesai (`COMPLETION 100%`), klik **Fill Audit Summary** untuk mengisi ringkasan audit.
  5. Klik **View Audit Report →** untuk melihat pratinjau laporan, atau **Submit CAPA →** untuk menindaklanjuti temuan terbuka.

### 6.4 Audit Report Preview (`/audits/:planId/schedule/:scheduleId/report`)
- **Langkah Penggunaan:** Halaman menampilkan *Audit Summary* dan *Checklist Result* lengkap beserta pratinjau lampiran bukti (*Evidence*) untuk item **Pass** maupun **Fail** (thumbnail foto dan tautan **View PDF**, serta tombol **Retry** bila ada bukti yang gagal dimuat). Pengguna dapat membuat tautan PDF, mengunduh file PDF langsung (`audit-report-....pdf`), membagikan tautan laporan, atau mencetak halaman dengan format cetak A4 bawaan browser.

---

## 7. Findings (Temuan Audit)

- **Deskripsi & Tujuan:** Mencatat, melihat, menyaring, dan memperbarui temuan ketidaksesuaian hasil audit beserta foto bukti.
- **Hak Akses:** Quality Manager, Auditor Internal, Admin.
- **Langkah Penggunaan (Melihat & Filter):**
  1. Klik menu **Findings** di sidebar kiri.
  2. Gunakan deretan **chip filter kategori** di bagian atas (**All**, lalu kategori aktif dari konfigurasi sistem seperti **Major NC**, **Minor NC**, dll.) dan navigasi halaman (`10` item/halaman) untuk menyaring daftar temuan operasional *(temuan dengan CAPA sudah Closed > 24 jam otomatis tidak ditampilkan di daftar harian)*.
  3. Klik **Details →** pada kartu untuk membuka halaman detail (`/findings/:id`), atau **Edit** untuk memperbarui isi temuan.
- **Langkah Penggunaan (Tambah / Edit Finding):**
  1. Klik **+ New Findings** di pojok kanan atas (atau **Edit** pada kartu).
  2. Isi judul temuan, pilih **Category** (diambil dinamis dari kategori aktif sistem), pilih **Department**, masukkan **Clause Reference** *(opsional untuk temuan manual; otomatis terkunci mengikuti item checklist bila berasal dari Audit Checklist)*, deskripsi, dan unggah foto bukti.
  3. Simpan perubahan.
- **Expected Result:** Kartu temuan tampil dengan warna aksen kategori, badge status (*Open*, *In Progress*, *Closed*), tanggal terformat konsisten, serta jumlah temuan yang sesuai filter; halaman detail (`/findings/:id`) menampilkan judul, deskripsi, foto bukti, badge **Category**, **Clause Reference**, serta metadata pelapor/departemen/status/tanggal.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Findings — tandai filter chip kategori All/Major NC/Minor NC, badge status pada kartu, dan tombol + New Findings]`

---

## 8. CAPA (Corrective and Preventive Action)

- **Deskripsi & Tujuan:** Mengelola tindakan korektif & preventif atas temuan audit hingga penutupan.
- **Hak Akses:** Quality Manager, Auditor Internal, Admin untuk melihat, membuat (`/capa/new`), dan mengubah status (catatan: pembuatan/pengubahan status tetap mengikuti aturan validasi di backend sesuai hak pengguna/PIC).
- **Langkah Penggunaan:**
  1. Klik menu **CAPA** di sidebar kiri (daftar menampilkan CAPA operasional dengan pagination `10` item/halaman; item berstatus terminal `Closed > 24 jam` disembunyikan secara otomatis dari tampilan harian).
  2. Untuk mengubah status langsung dari kartu, klik badge status pada kartu CAPA dan pilih status tujuan.
  3. Untuk melihat rencana tindakan lengkap, klik **Details →** (`/capa/:id`) yang menampilkan *Root Cause*, tautan ke **Finding** terkait, *Action Plan*, *Preventive Action* (jika ada), *Assignee*, dan *Due Date*.
  4. Untuk membuat CAPA baru, klik **+ New CAPA**, isi *Title* (maks 200 karakter), pilih *Linked Finding*, isi *Description* & *Action Plan* (maks 1000 karakter), tentukan *Person In Charge* dan *Deadline*.
- **Expected Result:** Daftar CAPA dan detailnya tersinkronisasi dengan temuan serta status aktif dari System Configuration.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman CAPA List & Detail — tandai tombol + New CAPA, badge dropdown status, dan link Linked Finding]`

---

## 9. User Management (Khusus Admin)

- **Deskripsi & Tujuan:** Mengelola akun pengguna non-Admin (melihat daftar, mencari, menyaring role/status, mengubah data/role/status, serta menonaktifkan akun).
- **Hak Akses:** **Admin**.
- **Prasyarat:** Login sebagai Admin.
- **Langkah Penggunaan:**
  1. Klik menu **Users** di sidebar kiri.
  2. Gunakan **kolom Search** (mencari nama atau email), dropdown filter **Role** (*Quality Manager*, *Auditor Internal*, *Auditee*), dan pill filter **Status** (*All*, *Active*, *Inactive*, *Pending*). Klik **Reset** untuk menghapus semua filter.
  3. Klik ikon pensil (biru) di kolom **Action** untuk membuka modal **Edit User** (*Username* maks 60 karakter, *Email*, toggle *Active/Inactive*, dan *Role*), lalu simpan.
  4. Klik ikon tempat sampah (merah) di kolom **Action** untuk membuka modal **Deactivate User** dan mengatur status user menjadi **Inactive** (akses login ditangguhkan).
- **Expected Result:** Tabel (7 baris per halaman) langsung menampilkan perubahan role atau status pengguna tanpa perlu refresh halaman.
- **Catatan:** Akun ber-role *Admin* sengaja disaring agar tidak tampil di tabel ini. Tombol tambah user dari panel Admin (*Add User*) saat ini ditangguhkan untuk sprint berikutnya sehingga pendaftaran user baru dilakukan melalui halaman Sign Up.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Users Management — tandai Search, Role Dropdown, Status Pills, tombol Reset, dan ikon Edit/Deactivate]`

---

## 10. ISO Standards Management (Khusus Admin)

- **Deskripsi & Tujuan:** Mengelola daftar standar ISO yang dipakai dalam penyusunan template checklist dan audit.
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:**
  1. Klik menu **ISO Standards** di sidebar kiri.
  2. Untuk menambah standar baru, klik tombol **+ Add Standard**, isi kode standar, nama, dan deskripsi, lalu simpan.
  3. Gunakan tombol **Edit** (ikon pensil) untuk memperbarui data atau toggle status aktif/nonaktif standar ISO, serta tombol **Delete** (ikon tempat sampah) jika ingin menonaktifkan/menghapus sesuai kebijakan sistem.
- **Expected Result:** Daftar standar ISO diperbarui dan langsung tersedia di modul *Checklist Templates* bila berstatus aktif.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman ISO Standards Management dengan tombol + Add Standard dan tabel daftar ISO]`

---

## 11. Departments Management (Khusus Admin)

- **Deskripsi & Tujuan:** Mengelola departemen/divisi organisasi beserta logo dan warna aksennya yang muncul di Dashboard *Compliance Score* dan *Kalender Audit*.
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:**
  1. Klik menu **Departments** di sidebar kiri.
  2. Tabel atas menampilkan daftar departemen terurut abjad (7 baris per halaman) beserta logo, warna aksen, status, dan tanggal.
  3. Untuk **menambah departemen**, isi form *Add New Department* di bagian bawah tabel (nama departemen, toggle status aktif/nonaktif, pilih warna via *Color Picker* atau biarkan warna otomatis, serta unggah file logo jika ada), lalu klik simpan.
  4. Untuk **mengubah atau menghapus**, klik ikon pensil (membuka modal *Edit Department*) atau ikon tempat sampah (membuka modal konfirmasi *Delete Department*) pada kolom **ACTION**.
- **Expected Result:** Departemen aktif baru muncul di daftar serta warnanya terhubung ke titik kalender audit & kartu *Compliance Score*.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Departments Management — tandai tabel daftar, Color Picker, Logo Picker, dan form tambah]`

---

## 12. Checklist Template Management (Khusus Admin)

- **Deskripsi & Tujuan:** Mengelola template daftar periksa audit yang terhubung ke Standar ISO dan Departemen aktif.
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:**
  1. Klik menu **Checklist Templates** di sidebar kiri.
  2. Gunakan pencarian atau dropdown filter **ISO Standard** (hanya menampilkan standar aktif) untuk menyaring template.
  3. Klik tombol **+ Add Template** untuk membuka form pembuatan template baru (`/templates?action=create`): isi judul, pilih departemen, pilih standar ISO, dan tambahkan daftar pertanyaan beserta *clause reference*.
  4. Pada tabel daftar, klik **Edit** atau **Delete** pada template kustom untuk mengubah isi atau menghapusnya.
- **Expected Result:** Template yang dibuat siap dipilih Auditor/Quality Manager saat memulai sesi audit baru.
- **Catatan Penting:** Template bawaan sistem ditandai dengan badge **System** dan **Locked** pada kolom aksi sehingga tidak dapat diedit atau dihapus. Template yang memakai ISO berstatus nonaktif juga ditandai agar Admin dapat meninjaunya.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Checklist Templates — tandai filter ISO, tombol + Add Template, dan penanda System/Locked]`

---

## 13. SPC Unit Management (Khusus Admin)

- **Deskripsi & Tujuan:** Mengelola daftar satuan pengukuran dan simbol (misal mm, kg, °C) untuk kebutuhan modul **SPC Analysis**.
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:**
  1. Klik menu **SPC Units** di sidebar kiri.
  2. Klik **+ Add SPC Unit** untuk menambahkan unit baru (`Unit Name`, `Symbol`, `Description`, status).
  3. Klik ikon pensil untuk mengubah data/status unit atau ikon tempat sampah untuk menonaktifkan unit yang sudah tidak dipakai.
- **Expected Result:** Satuan yang berstatus aktif langsung muncul di dropdown pilihan satuan pada form **SPC Analysis**.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman SPC Unit Management dengan tombol + Add SPC Unit dan kolom Symbol/Status]`

---

## 14. SPC Analysis & Analyses History

- **Deskripsi & Tujuan:** Menghitung kapabilitas proses (`Cp`, `Cpk`, `Mean`, `Std Dev`, `UCL`, `LCL`) dari data sampel Excel serta mendeteksi titik di luar batas kendali (*Out of Control*).
- **Hak Akses:** Admin, Quality Manager, Auditor Internal.
- **Prasyarat:** Menyiapkan file Excel (`.xlsx` atau `.xls`, ukuran maksimal 10 MB) berisi minimal 2 nilai data numerik, serta menentukan batas spesifikasi (`LSL` dan `USL` dengan `LSL < USL`).
- **Langkah Penggunaan:**
  1. Klik menu **SPC Analysis** di sidebar kiri.
  2. Unggah file Excel sampel data pengukuran.
  3. Isi **Product Name**, **Target Value** (opsional), pilih **Unit** dari daftar satuan aktif, masukkan nilai numerik **LSL** (*Lower Specification Limit*) dan **USL** (*Upper Specification Limit*), serta **Description** (opsional).
  4. Klik tombol analisis.
  5. Untuk melihat riwayat analisis sebelumnya, klik **View History** di pojok kanan atas (`/spc-analysis/history`), lalu saring berdasarkan **Analysis Status** (*Process Capable*, *Marginal*, *Not Capable*, *Process Unstable*) dan periode waktu (*All Time*, *3 Months*, *6 Months*, *1 Year*). Klik baris riwayat untuk membuka detail (`/spc-analysis/history/:id`).
- **Expected Result:** Sistem menampilkan nilai `Mean`, `Std Dev`, `UCL`, `LCL`, `Cp`, `Cpk`, badge status kapabilitas, dan grafik **Control Chart** interaktif lengkap dengan penanda titik *Out of Control* bila ditemukan.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman SPC Analysis & Control Chart + Analyses History]`

---

## 15. System Configuration (Khusus Admin)

- **Deskripsi & Tujuan:** Mengatur konfigurasi global aplikasi meliputi zona waktu, format tampilan tanggal, daftar kategori temuan (*Findings Category*), dan status tindak lanjut (*CAPA Statuses*).
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:**
  1. Klik menu **System Configuration** di sidebar kiri.
  2. **Kartu General Settings (Localization & System Clock):**
     - Pilih **Time Zone**: `WIB - Western Indonesia Time (UTC+07:00)`, `WITA - Central Indonesia Time (UTC+08:00)`, atau `WIT - Eastern Indonesia Time (UTC+09:00)` (opsi dimuat dinamis dari sistem).
     - Pilih **Date Format**: `DD MMM YYYY` *(default, contoh: `27 Aug 2026`)*, `DD/MM/YYYY`, `YYYY-MM-DD`, atau `DD-MM-YYYY`.
     - Klik **Save Changes** (atau **Discard** untuk membatalkan perubahan).
  3. **Kartu Findings Category:** Klik **Add Category**, Edit (ikon pensil), atau Hapus untuk mengelola nama kategori, warna HEX (*Color Picker*), deskripsi, tingkat *severity*, dan *requiresImmediateAction*. *(Kategori yang masih dipakai data Finding akan ditolak penghapusannya dengan pesan peringatan di modal.)*
  4. **Kartu CAPA Statuses:** Kelola status alur CAPA beserta warna HEX, urutan tampil (*orderIndex*), dan status terminal (*isTerminal*). *(Status yang masih dipakai data CAPA juga tidak dapat dihapus dan menampilkan pesan penolakan.)*
- **Expected Result:** Perubahan konfigurasi tersimpan dan langsung diterapkan pada tampilan tanggal di halaman terkait, filter kategori di *Findings*, serta pilihan status di *CAPA*.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman System Configuration — tandai Time Zone, Date Format, kartu Findings Category, dan kartu CAPA Statuses]`

---

## 16. Recent Changes & Users' Activity (Khusus Admin)

### 16.1 Recent Changes (`/recent-changes`)
- **Deskripsi & Tujuan:** Memantau jejak audit perubahan yang dilakukan Admin (penambahan/pembaruan/penonaktifan User, Departemen, ISO Standard, Checklist Template, SPC Unit, dan System Configuration).
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:** Buka dari tautan *View All* di Admin Dashboard (`/recent-changes`). Saring riwayat menggunakan kolom pencarian, dropdown **Module** (*Department Management*, *User Management*, *SPC Unit Management*, *ISO Standard Management*, *Checklist Template Management*, *System Configuration Management*), atau pemilih **rentang 2 tanggal kalender** (Senin–Minggu). Klik **Reset** untuk membersihkan filter.

### 16.2 Users' Activity & User Overview (`/users-activity`, `/user-overview/:userId`)
- **Deskripsi & Tujuan:** Memantau log aktivitas operasional pengguna (*Quality Manager*, *Auditor Internal*, dan *Auditee*).
- **Hak Akses:** **Admin**.
- **Langkah Penggunaan:** Buka dari tautan *View All* di Admin Dashboard (`/users-activity`). Cari nama/aktivitas atau saring menurut **Role** (*Quality Manager*, *Auditor Internal*, *Auditee*), lalu klik baris pengguna untuk membuka **User Overview** (`/user-overview/:userId`).

---

## 17. Profile & Pengaturan Akun Pribadi

- **Deskripsi & Tujuan:** Melihat informasi identitas akun, mengubah nama, mengganti/menghapus foto profil, mengganti password, serta melihat statistik kinerja pribadi (khusus *Auditor Internal*).
- **Hak Akses:** Semua role Web (`Admin`, `QualityManager`, `AuditorInternal`).
- **Langkah Penggunaan (Melihat Profile):**
  - Klik avatar pengguna di pojok kanan atas Header (atau menu **Profile** khusus Admin) untuk membuka `/profile`.
  - **Admin & Quality Manager** melihat informasi akun pribadi tanpa kartu KPI individual.
  - **Auditor Internal** juga melihat kartu KPI pribadi (*Quality Gauge*, ringkasan penugasan) dan daftar *Recent Activity*.
  - Admin dapat mengganti password langsung melalui modal **Change Password** di halaman Profile maupun lewat Edit Profile.
- **Langkah Penggunaan (Edit Profile - `/profile/edit`):**
  1. Klik **Edit Profile**.
  2. Ubah **Name** (maks 60 karakter; **Email** bersifat terkunci / *read-only*).
  3. Klik ikon kamera untuk memilih foto (format **JPG/JPEG atau PNG maksimal 5 MB**) atau menghapus foto profil. *(Perubahan foto bersifat pratinjau/staging dan baru benar-benar tersimpan ke server setelah Anda menekan **Save Changes**.)*
  4. Jika ingin mengubah password sekaligus, isi **New Password** & **Confirm Password** sesuai indikator kekuatan password (minimal 8 karakter: huruf besar, kecil, angka, dan simbol).
  5. Klik **Save Changes** lalu konfirmasi pada modal simpan.
- **Screenshot Placeholder:** `[SCREENSHOT PLACEHOLDER: Halaman Profile & Edit Profile — tandai avatar, role badge, tombol Edit Profile, dan staging foto sebelum Save Changes]`

---

## 18. Frequently Asked Questions (FAQ)

1. **Mengapa saya tidak bisa login dengan akun Auditee di Web?**  
   Akun dengan role **Auditee** dirancang khusus untuk menggunakan aplikasi **QualiTrack Mobile**. Platform Web hanya diperuntukkan bagi **Admin**, **Quality Manager**, dan **Auditor Internal**.
2. **Kenapa tombol "Audit Checklist" tidak bisa diklik?**  
   Ada dua kemungkinan: (a) jadwal audit tersebut sudah berstatus **Completed**, atau (b) Anda login sebagai **Auditor Internal** yang namanya tidak ditugaskan pada jadwal audit tersebut.
3. **Kenapa foto profil baru belum berubah di server padahal sudah dipilih di halaman Edit Profile?**  
   Sistem menerapkan mode *staging*. Anda harus menekan tombol **Save Changes** dan mengonfirmasi penyimpanan agar foto baru atau penghapusan foto benar-benar disimpan.
4. **Mengapa ada template checklist yang berlabel `System` dan tombol edit/hapusnya terkunci (`Locked`)?**  
   Template bertanda `System` adalah template standar bawaan sistem yang dilindungi agar struktur audit dasar tidak rusak atau terhapus secara tidak sengaja.
5. **Di mana letak tombol untuk menambah user oleh Admin?**  
   Berdasarkan keputusan sprint berjalan, fitur *Add User* di panel Admin sementara dinonaktifkan. Pengguna baru (`Quality Manager` / `Auditor Internal`) mendaftar mandiri melalui halaman **Sign Up** dan memverifikasi kode OTP lewat email.

---

## 19. Troubleshooting

| Gejala | Penyebab Umum | Tindakan Pengguna |
|---|---|---|
| Muncul pesan *"Your role has been updated. Please sign in again..."* | Admin baru saja mengubah role akun Anda ketika sesi lama masih terbuka. | Login ulang menggunakan email dan password Anda untuk memuat izin akses terbaru. |
| Muncul pesan *"LSL must be less than USL"* saat analisis SPC | Nilai batas bawah (`LSL`) lebih besar atau sama dengan batas atas (`USL`). | Periksa kembali input angka `LSL` dan `USL`, pastikan `LSL < USL`. |
| Unggah file SPC gagal dengan pesan ukuran/format | File melebihi `10 MB`, format bukan `.xlsx`/`.xls`, atau berisi kurang dari 2 angka sampel. | Pastikan file bertipe Excel yang valid, berukuran maksimal 10 MB, dan memiliki minimal 2 data numerik. |
| Tidak ada daftar temuan saat membuka filter kategori tertentu | Memang belum ada data temuan dengan kategori tersebut, atau filter belum dikembalikan ke **All**. | Klik chip **All** pada halaman Findings untuk menampilkan seluruh kategori temuan. |
| Kode OTP tidak diterima saat Sign Up / Lupa Password | Email masuk ke folder Spam/Junk atau penulisan email keliru. | Periksa folder Spam/Promotions; tunggu hitung mundur 60 detik selesai lalu klik kirim ulang OTP. |

---

## 20. Technical Support

Jika kendala tetap berlanjut di luar panduan di atas, silakan hubungi penanggung jawab sistem organisasi Anda dengan menyertakan **email akun**, **role**, **halaman/URL yang diakses**, serta **tangkapan layar pesan error**:

| Peran Dukungan | Penanggung Jawab | Kontak *(Isi Sebelum Rilis)* |
|---|---|---|
| Administrator Sistem Internal | `[Nama Admin / IT Organisasi]` | `[email-admin@perusahaan.com]` |
| Tim Pengembang Frontend QualiTrack | Habib (PIC Frontend) | `[kontak-tim-qualitrack]` |
| Dukungan Backend & Server API | Tim Backend QualiTrack | `[kontak-backend-qualitrack]` |

# Dokumentasi Frontend Web — QualiTrack

Direktori ini berisi seluruh paket dokumentasi **PIC Frontend** yang disusun berdasarkan dokumen panduan **QUALITRACK — Panduan 12 Dokumentasi Utama** serta diverifikasi langsung terhadap implementasi kode final pada `frontend/`.

---

## Daftar Dokumen Tersedia

| Kode Panduan | File | Peran PIC | Target Pembaca | Media Penyimpanan Rekomendasi *(Halaman 15 Panduan)* |
|---|---|---|---|---|
| **01 (Porsi Web)** | [01_SRS_FRONTEND_CONTRIBUTION.md](./01_SRS_FRONTEND_CONTRIBUTION.md) | Bersama Tim *(bagian Web FE)* | Developer & Stakeholder | Gabungkan ke dokumen induk SRS (ekspor PDF -> **Google Drive**) |
| **02 (Porsi Web)** | [02_SYSTEM_ARCHITECTURE_FRONTEND.md](./02_SYSTEM_ARCHITECTURE_FRONTEND.md) | Bersama BE & Mobile *(bagian Web FE)* | Developer | Gabungkan ke Architecture Doc (**GitHub** & ekspor PDF) |
| **04 (Utama FE)** | [04_FRONTEND_TECHNICAL_DOCUMENTATION.md](./04_FRONTEND_TECHNICAL_DOCUMENTATION.md) | **Frontend (Utama)** | Web Developer | **GitHub** (`frontend/docs/`) — *living documentation* |
| **09 (Utama FE)** | [09_END_USER_DOCUMENTATION_WEB.md](./09_END_USER_DOCUMENTATION_WEB.md) | **Frontend**, dibantu UI/UX | Pengguna & Stakeholder | Lengkapi placeholder screenshot bersama UI/UX -> ekspor PDF -> **Google Drive** |
| **11 (Porsi Web)** | [11_SOFTWARE_TESTING_FRONTEND.md](./11_SOFTWARE_TESTING_FRONTEND.md) | Bersama Tim *(Test Case `TC-WEB-*`)* | Developer, QA & Stakeholder | Pindahkan/gabungkan matriks ke Excel Testing Report -> **Google Drive** *(jangan tandai `Pass` sebelum diuji manual)* |
| **12 (Porsi Web)** | [12_DEPLOYMENT_MAINTENANCE_HANDOVER_FRONTEND.md](./12_DEPLOYMENT_MAINTENANCE_HANDOVER_FRONTEND.md) | Bersama BE & Mobile *(bagian Web FE)* | Developer Penerus & Stakeholder | **GitHub** & bundel dokumen serah terima final (**Google Drive**) |

---

## Catatan Kepatuhan Panduan

- **Tanpa Data Sensitif:** Seluruh file tidak memuat password, API key, token, atau credential production.
- **Diselaraskan dengan Implementasi Aktual:** Daftar route (`React.lazy()`), endpoint API (`VITE_API_BASE_URL`), dependensi (`package.json`), pembatasan role, fitur pending (*Add User*), pagination (`server-side`, `getAllPages`, & `AuditReport` 8/halaman), filter operasional 24 jam (*Audits*, *Findings*, *CAPA*), *evidence preview* Pass/Fail, serta hasil *automated tests* (`35/35`), `oxlint` (`0 warnings`), dan `vite build` dicatat sesuai kode aktual per `2026-12-06` (FE `f35322d`, BE `71d107f`, Mobile `2c1767a`).

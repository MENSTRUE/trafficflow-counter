# AGENTS.md — TrafficFlow Counter (Day 59 / 100 Days of Projects)

Aturan operasional wajib bagi *coding agent* dan engineer pada repository `trafficflow-counter`.

## 1. Project Context & Source-of-Truth Priority
1. **Bukti Eksperimen & Audit:** `reports/*.json`, `reports/*.csv`, dan `notebooks/day59_trafficflow_counter.ipynb`.
2. **Kontrak Model & Checkpoint:** `models/model_metadata.json`, `models/traffic_counter.onnx` (Git LFS), `models/csrnet.pt`, `models/mobile_density.pt`.
3. **Kode Aplikasi:** `backend/app/**`, `backend/tests/**`, `frontend/src/**`, dan `scripts/run_dev.ps1`.
4. **Dokumentasi:** `README.md`, `docs/id/*.md`, `docs/en/*.md`, serta `README.md` per subfolder.

## 2. Filesystem Invariants
- Pertahankan struktur standar: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
- **Dilarang** membuat folder `datasets/` atau `src/` di root repository.
- **Dilarang** memasukkan `models/` atau checkpoint ke `.gitignore`; gunakan Git LFS (`.gitattributes`) untuk `*.onnx`.

## 3. Before – Now – Next
- **Before:** Eksperimen TRANCOS v3 (`1,244` gambar, split `403/420/421`), `csrnet` champion (`test GAME(0) = 3.572`), `traffic_counter.onnx` (`65.06 MB`), laporan & visual.
- **Now:** Repository tersinkronisasi, backend FastAPI lulus `6/6 pytest`, frontend React lolos `tsc -b && vite build`, dan konsol aktif di `http://localhost:5173`.
- **Next:** Tangkapan layar UI di `assets/screenshots/`, evaluasi lintas-kamera / flow berbasis dataset lanjutan jika dibutuhkan, serta Docker & CI.

## 4. Scientific Integrity & Claim Boundaries
- Wajib membedakan tegas: *implemented vs planned*, *verified vs assumed*, *validation vs test*, *count in ROI vs flow/speed/localization/cross-camera generalization*, dan *research prototype vs production-ready*.
- `traffic_counts_datasd.csv` tidak dipakai dalam pelatihan/evaluasi model.
- Dilarang mengarang metrik; selalu rujuk ke artefak di `reports/` dan `models/model_metadata.json`.

## 5. Model & Inference Post-Processing Rules
- Input `traffic_counter.onnx`: tensor RGB `float32` `(N, 3, 480, 640)` `[0.0, 1.0]`.
- Pasca-pemrosesan: *bilinear upsample* output ke `480x640`, bagi `64`, kalikan masker ROI, jumlahkan, lalu kalikan faktor skala (`default_scale = 1.015` dari `model_metadata.json`).

## 6. Coding, Security & Testing Standards
- **Backend (`backend/AGENTS.md`):** FastAPI modular, validasi input & rentang parameter (`HTTP 422`), proses gambar di RAM saja, wajib lulus `pytest -v` (`6/6`).
- **Frontend (`frontend/AGENTS.md`):** TypeScript `strict: true`, **nol emoji** di seluruh kode/UI, tampilkan batas klaim TRANCOS, wajib lulus `npm run build`.
- **Bilingual Docs Sync:** Jaga keseimbangan cakupan `README.md`, `docs/id/`, dan `docs/en/` serta validitas seluruh tautan relatif.

## 7. Prohibited Actions & Definition of Done
- **Dilarang:** Mengubah artefak eksperimen secara diam-diam, mengabaikan kegagalan test, memakai emoji di kode/UI, atau membocorkan kredensial.
- **Definition of Done:** Seluruh test `pytest` hijau, `npm run build` hijau tanpa error, tautan relatif valid, dan commit menggunakan *Conventional Commits*.

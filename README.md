# Day 59/100 — TrafficFlow Counter

> **Dokumentasi Bilingual:** [Bahasa Indonesia (`docs/id/README.md`)](docs/id/README.md) | [English (`docs/en/README.md`)](docs/en/README.md) | [Indeks Dokumentasi (`docs/README.md`)](docs/README.md)

**TrafficFlow Counter** adalah sistem penghitungan jumlah kendaraan pada kondisi kemacetan berbasis *density-map regression* (**CSRNet** vs **MobileDensity**, champion **`csrnet`** diekspor ke **`models/traffic_counter.onnx`**, Git LFS) menggunakan dataset publik **TRANCOS v3** dengan protokol resmi **ROI** (*Region of Interest*) dan metrik **GAME(0–3)**. Proyek ini dilengkapi layanan inferensi lokal **FastAPI** (`backend/`) dan konsol operasional interaktif **React + TypeScript + Tailwind CSS + Recharts** (`frontend/`) dengan editor poligon ROI langsung di atas foto jalan raya.

---

## 1. Ringkasan Eksekutif

- **Identitas Proyek:** Day 59 dari *100 Days of Projects* (`https://github.com/MENSTRUE/trafficflow-counter.git`).
- **Masalah Nyata:** Pada kemacetan lalu lintas, kendaraan saling menutupi (*heavy occlusion*) sehingga deteksi per objek konvensional sering gagal. Pendekatan regresi peta kepadatan memprediksi *density map* yang jika dijumlahkan di dalam ROI menghasilkan estimasi jumlah kendaraan.
- **Batas Klaim Utama:** Proyek ini mengevaluasi **jumlah kendaraan per gambar di dalam ROI** serta akurasi global dan sub-wilayah (**GAME(0–3)**). Proyek ini **TIDAK** mengukur arus lalu lintas per waktu (*traffic flow / vehicles per time*), kecepatan, antrean, lokalisasi/deteksi tiap kendaraan secara individual, maupun generalisasi lintas-kamera.
- **Champion & Metrik Held-Out Test (`421` gambar test, `16,652` kendaraan):** **`csrnet`** (`16,263,489` parameter, pretrained ImageNet) terpilih sebagai champion berdasarkan `validation GAME(0) = 3.870` (mengalahkan `mobile_density` `5.379` dan baseline *uniform density* `16.670`), dengan faktor skala kalibrasi `1.015` (dipilih hanya pada `val`). Pada `test` held-out, **`csrnet`** mencapai **`GAME(0) / MAE = 3.572`** (`95% CI bootstrap`: `3.25 – 3.93`, dibanding baseline `13.253`), **`GAME(1) = 5.676`**, **`GAME(2) = 8.010`**, **`GAME(3) = 12.545`**, **`RMSE = 5.051`**, **`R2 = 0.900`**, dan **`rel_error = 0.090`**.
- **Validasi ONNX & Aplikasi Full-Stack:** `models/traffic_counter.onnx` (`65.06 MB`, input `[1, 3, 480, 640]`, output `[1, 1, 60, 80]`) lolos `onnx.checker` dengan `max_abs_density_diff = 1.94e-7`, `max_abs_count_diff = 7.63e-6` (`passed = True`), dan median latensi ONNX CPU `1073.35 ms` pada benchmark 1 gambar di notebook. Backend FastAPI lulus **6/6 automated pytest**, frontend React + TypeScript strict lulus **Vite production build** (`1,995` modul, 0 error), dan konsol berjalan di `http://localhost:5173` (`ONNX READY (640x480)`).
- **Kejujuran Bukti:** Seluruh metrik, audit, dan paritas ONNX berasal dari artefak eksekusi notebook Day 59 di `reports/` dan `models/model_metadata.json`. Tangkapan layar UI di `assets/screenshots/` belum terpasang dan ditandai secara transparan.

---

## 2. Pernyataan Masalah, Target Pengguna, Tujuan & Ruang Lingkup

### Pernyataan Masalah Nyata
Dalam kondisi kemacetan padat, bodi kendaraan saling tumpang-tindih dan sudut kamera pengawas jalan raya umumnya berada di ketinggian tetap dengan area jalan yang dibatasi masker ROI. Penghitungan manual tidak skalabel, sedangkan pendekatan *density-map regression* memungkinkan estimasi jumlah kendaraan di dalam ROI secara langsung dari integrasi kepadatan spasial.

### Target Pengguna & Kasus Penggunaan
- **AI/ML & Computer Vision Engineer:** Mempelajari *density-map regression* (`CSRNet` vs `MobileDensity`), protokol evaluasi spasial **GAME(0–3)**, kalibrasi skala global di validasi, serta paritas ekspor ONNX.
- **Peneliti Transportasi & Mahasiswa:** Menganalisis galat hitungan berdasarkan tingkat kepadatan (`reports/test_by_density.csv`), proksi scene/ROI (`reports/test_by_scene.csv`), dan perbandingan terhadap *uniform density baseline*.
- **Engineer Prototipe Aplikasi:** Menguji penghitungan jumlah kendaraan per frame di dalam poligon/masker ROI dan mengekspor log sesi ke CSV.

### Tujuan & Pertanyaan Penelitian
1. Bagaimana performa model *density-map regression* (`csrnet` dan `mobile_density`) dibandingkan *uniform density baseline* pada protokol **GAME(0–3)**?
2. Bagaimana pengaruh tingkat kepadatan kendaraan (`rendah`, `sedang`, `tinggi`) dan variasi scene/ROI terhadap kesalahan hitungan pada split `test`?
3. Bagaimana menjaga paritas numerik dan kontrak pasca-pemrosesan (`upsample bilinear -> /64 -> *ROI -> sum -> *scale`) saat mengekspor model ke ONNX?

### Ruang Lingkup & Batas Klaim
| Dievaluasi / Diimplementasikan di Sini | TIDAK Dievaluasi / Di Luar Cakupan (`Non-Goals`) |
|---|---|
| Estimasi jumlah kendaraan per gambar di dalam ROI (`640x480` RGB). | Pengukuran arus lalu lintas per satuan waktu (*flow*), kecepatan kendaraan, atau panjang antrean. |
| Metrik global & sub-wilayah **GAME(0–3)**, MAE, RMSE, bias, rel_error, dan R2. | Deteksi *bounding box* atau lokalisasi koordinat tiap kendaraan secara terpisah. |
| Perbandingan terhadap *uniform density baseline* & kalibrasi skala di `val`. | Generalisasi lintas-kamera tervalidasi (nama file tidak memuat ID kamera; literatur melaporkan *scene* yang sama dapat muncul di `train` dan `test`). |
| Ekspor & verifikasi `models/traffic_counter.onnx` + prototipe lokal FastAPI & React. | `traffic_counts_datasd.csv` (hanya diaudit sebagai CSV terpisah; tidak terhubung ke gambar TRANCOS dan tidak dipakai melatih/menguji model), serta deployment produksi/RTSP. |

---

## 3. Before – Now – Next

| Fase | Status & Ringkasan |
|---|---|
| **Before** | Eksperimen riset berjalan pada `1,244` gambar TRANCOS v3 (`46,710` titik anotasi di dalam ROI), menghasilkan `csrnet` champion (`test GAME(0) = 3.572`), `mobile_density` pembanding, `traffic_counter.onnx` (`65.06 MB`), checkpoint `.pt`, laporan di `reports/`, aset visual di `assets/`, dan diagram Mermaid di `assets/diagrams/inference_pipeline.mmd`. |
| **Now** | Struktur standar repository `MENSTRUE/trafficflow-counter` terinisialisasi dan tersinkronisasi; backend FastAPI lulus **6/6 pytest**, frontend React + Recharts lulus **Vite production build**, dan konsol web berjalan di `http://localhost:5173` dengan editor ROI poligon interaktif, 4 mode visualisasi (*Heatmap + ROI*, *Split Wipe*, *Pure Density*, *ROI Mask*), breakdown kuadran 2x2 (`GAME-1`), benchmark GAME & error analysis, serta galeri aset. |
| **Next** | Menambahkan tangkapan layar UI ke `assets/screenshots/`, melengkapi dokumentasi teknis bilingual penuh (`docs/id/` & `docs/en/` + README komponen + `AGENTS.md`), serta — jika dibutuhkan ke depan — mengkaji dataset berlabel ID kamera untuk evaluasi lintas-kamera, video berlabel waktu untuk *flow*, serta autentikasi/Docker/CI. |

---

## 4. Status Implementasi & Kematangan Fitur

| Komponen / Fitur | Status | Bukti Verifikasi |
|---|---|---|
| Notebook Eksperimen TRANCOS v3 & Ekspor ONNX | **Implemented** | `notebooks/day59_trafficflow_counter.ipynb` (`1,244` gambar, split `403/420/421`) |
| Model Champion `csrnet` (`traffic_counter.onnx`) & Checkpoints `.pt` | **Implemented & Loaded** | `models/traffic_counter.onnx` (`65.06 MB`, Git LFS), `csrnet.pt`, `mobile_density.pt`, `model_metadata.json`; paritas di `reports/onnx_validation.json` |
| Backend FastAPI (`/health`, `/model-info`, `/count`, `/analytics/overview`) | **Implemented & Tested** | `pytest backend/tests -v` (**6/6 passed**); mendukung poligon ROI, masker PNG ROI, dan *full frame* |
| Frontend React TrafficFlow Console (3 Tab + ROI Editor + Split Wipe + CSV) | **Implemented & Built** | `tsc -b && vite build` (`1,995` modul, 0 error TypeScript, `3.14s`) |
| Evaluasi Lintas-Kamera, Pengukuran Flow/Kecepatan & Deteksi Per Objek | **Planned / Out of Scope** | Tidak tersedia pada dataset/prototipe saat ini |
| Autentikasi API, Docker & GitHub Actions CI | **Planned** | Belum diimplementasikan (prototipe lokal) |

---

## 5. Arsitektur Sistem & Alur Kerja End-to-End

```mermaid
flowchart LR
    U[Pengguna / Analis] -->|Upload Foto Jalan + ROI Poligon/Mask + Scale| FE[React + Tailwind + Recharts :5173]
    FE -->|POST /api/v1/count| API[FastAPI Backend :8000]
    API -->|Resize Bilinear 640x480 RGB /255| ONNX[ONNX Runtime traffic_counter.onnx]
    ONNX -->|Density Map 1x1x60x80| POST[Upsample 480x640 -> /64 -> *ROI -> Sum -> *Scale]
    POST -->|Hitungan ROI + Kuadran 2x2 + Heatmap PNG| FE
    API -->|GET /api/v1/analytics/overview| REP[(reports/*.csv & *.json)]
    API -->|Static /static/plots & /examples| ASS[(assets/plots & examples)]
```

*Diagram alur inferensi tambahan juga tersedia di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd).*

### Alur Kerja End-to-End
1. **Audit & Split Resmi TRANCOS:** Memverifikasi `1,244` gambar (`640x480`), anotasi `dots.png` (`46,715` titik total; `46,710` titik di dalam ROI `mask.mat`), dan split resmi `training.txt` (`403`), `validation.txt` (`420`), `test.txt` (`421`).
2. **Ground-Truth Density Map & Pelatihan:** Setiap titik anotasi di dalam ROI diubah menjadi Gaussian (`sigma_at_640 = 8.0`) di-pool per blok `8x8` (`60x80`) dengan skala pelatihan `density_scale = 100.0` dan loss MSE berbobot ROI.
3. **Seleksi Champion & Kalibrasi:** `csrnet` dipilih berdasarkan `validation GAME(0)` terendah (`3.870`), faktor skala `1.015` dicari hanya pada `val`, lalu evaluasi `test` (`421` gambar) dijalankan sekali dengan *bootstrap 95% CI*.
4. **Inferensi Lokal FastAPI + React:** Backend menjalankan `traffic_counter.onnx` (`CPUExecutionProvider`), menerapkan ROI & faktor skala, menghitung pembagian 4 kuadran (`GAME-1`), dan mengembalikan *heatmap overlay* PNG Base64 ke frontend.

---

## 6. Dataset, Provenance, Lisensi, Audit & Anti-Leakage

### Sumber Dataset, Versi, Lisensi & Cara Memperoleh Kembali
- **Dataset:** **TRANCOS v3** (*TRaffic ANd COngestionS* — Guerrero-Gómez-Olmedo et al., IbPRIA 2015).
- **Tautan Resmi Dataset & Publikasi:**
  - Portal resmi dataset & benchmark: [GRAM UAH — TRANCOS Dataset](https://gram.web.uah.es/data/datasets/trancos/index.html)
  - Arsip data & kode asli penulis: [TRANCOS Dataset & Source Code (GRAM UAH)](http://agamenon.tsc.uah.es/Personales/rlopez/data/trancos)
  - Makalah referensi: [Extremely Overlapping Vehicle Counting (IbPRIA 2015 PDF)](https://gram.web.uah.es/data/publications/ibpria2015-guerrero.pdf)
- **Lokasi Penyimpanan & Re-Akuisisi:** Dataset mentah **tidak disimpan di Git** (`datasets/` dilarang di root sesuai `AGENTS.md`; pada sesi pelatihan notebook tercatat di `/kaggle/input/datasets/loliwibu/day-59`). Untuk memperoleh kembali: unduh paket TRANCOS dari tautan resmi di atas atau gunakan paket input yang sesuai dengan konfigurasi notebook (`notebooks/day59_trafficflow_counter.ipynb`).
- **Lisensi & Atribusi:** Citra berasal dari kamera pengawas lalu lintas publik (*Dirección General de Tráfico* / DGT Spanyol) yang disediakan untuk riset ilmiah. Wajib mencantumkan atribusi kepada Guerrero-Gómez-Olmedo et al. (*IbPRIA 2015*) dan memeriksa ketentuan penggunaan pada halaman sumber resmi sebelum redistribusi (*lisensi distribusi turunan belum diverifikasi secara terpisah di luar catatan notebook*).
- **File CSV Tambahan (`traffic_counts_datasd.csv`):** Terdeteksi di folder input (`2,670` baris) dan dicatat pada [`reports/auxiliary_csv_audit.json`](reports/auxiliary_csv_audit.json) sebagai data terpisah tanpa relasi ke gambar TRANCOS (`used_for_training = False`).

### Audit Integritas, Definisi Label, Split & Keterbatasan Leakage/Scene
Berdasarkan [`reports/dataset_audit.json`](reports/dataset_audit.json), [`reports/leakage_audit.json`](reports/leakage_audit.json), dan [`reports/split_summary.csv`](reports/split_summary.csv):
- **Integritas & Anotasi:** `1,244` gambar (`640x480`), `1,244` anotasi `dots.png` (`46,715` titik total; `46,710` titik di dalam ROI; selisih terhadap angka publikasi `46,796` dicatat sebagai indikator normal akibat potensi penyatuan titik pada `dots.png`), `1,244` masker `mask.mat` (rata-rata luas ROI `38.40%`), `0` gambar tanpa anotasi/ROI, `0` gambar berhitungan nol, dan `3` duplikat MD5 eksak. Rata-rata selisih integral *density map* `8x8` terhadap jumlah titik GT adalah `0.042`.
- **Split Resmi (`training.txt` / `validation.txt` / `test.txt`):**
  - `train`: `403` gambar (`13,535` kendaraan di ROI, rata-rata `33.59`/gambar)
  - `val`: `420` gambar (`16,523` kendaraan di ROI, rata-rata `39.34`/gambar)
  - `test`: `421` gambar (`16,652` kendaraan di ROI, rata-rata `39.55`/gambar)
- **Audit Leakage & Keterbatasan Proksi Scene:** Tidak ada tumpang-tindih indeks (`0`) maupun MD5 eksak lintas split (`exact_md5_overlap = 0`). Namun, nama file `image-<set>-<nomor>.jpg` tidak memuat ID kamera, dan setiap gambar memiliki `roi_id` unik (`1,244` ROI unik), sehingga proksi ROI tidak informatif (`roi_proxy_informative = False`) dan literatur melaporkan *scene* yang sama dapat muncul di `train` dan `test`. Oleh karena itu, **generalisasi lintas-kamera tidak diklaim**.

---

## 7. Arsitektur Model, Eksperimen, Kalibrasi & Pemilihan Champion

### Arsitektur & Kontrak I/O
- **Input Model:** Tensor RGB `float32` `(N, 3, 480, 640)` dalam rentang `[0.0, 1.0]`; normalisasi ImageNet (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`) berada di dalam modul model.
- **Output Model:** *Density map* `N x 1 x 60 x 80` (`H/8 x W/8`). Untuk memperoleh jumlah kendaraan di dalam ROI: lakukan *bilinear upsample* ke `480x640`, bagi `64`, kalikan masker ROI (`0/1`), jumlahkan seluruh piksel, lalu kalikan faktor skala (`1.015`).
- **Kandidat yang Dilatih (`seed = 42`, `epochs = 50`, `patience = 10`, `batch = 8`, `crop_hw = (384, 512)`):**
  1. **`csrnet`:** Frontend VGG16 (`features[:23]`, stride 8, pretrained ImageNet) + backend *dilated conv* (`512->512->512->256->128->64`, dilation 2) + conv `1x1` (`16,263,489` parameter).
  2. **`mobile_density`:** Frontend MobileNetV3-Large (`features[:7]`, stride 8, pretrained ImageNet) + kepala *dilated conv* ringan (`252,961` parameter).
  3. **`baseline_uniform`:** Prediksi kepadatan konstan per piksel ROI berdasarkan rata-rata `train`.

### Perbandingan Validasi & Seleksi Champion (`reports/validation_comparison.csv` & `reports/validation_selection.json`)
| Model | Val GAME(0) | Val GAME(1) | Val GAME(2) | Val GAME(3) | Val RMSE | Val R2 | Parameter | Peran |
|---|---|---|---|---|---|---|---|---|
| **`csrnet`** | **`3.870`** | **`5.818`** | **`8.107`** | **`12.672`** | **`5.156`** | **`0.888`** | `16,263,489` | **Champion Terpilih** |
| `mobile_density` | `5.379` | `7.730` | `10.159` | `15.067` | `7.333` | `0.773` | `252,961` | Pembanding Ringan |
| `baseline_uniform` | `16.670` | `28.105` | `36.230` | `43.200` | `20.211` | `-0.721` | `0` | Baseline Trivial |

- **Kalibrasi Skala (Hanya pada `val`):** Faktor skala `1.015` dipilih untuk meminimalkan `GAME(0)` validasi (`3.870 -> 3.856`), mengalahkan baseline (`16.670`).

---

## 8. Metrik Held-Out Test, Error Analysis & Bukti Visual

### Metrik Final pada `test` Set (`421` Gambar, `16,652` Kendaraan)
Dari [`reports/test_metrics.json`](reports/test_metrics.json) dan [`reports/test_summary.csv`](reports/test_summary.csv):

| Metrik | `csrnet` (Champion, `scale=1.015`) | `baseline_uniform` | Bootstrap 95% CI `GAME` (Model) |
|---|---|---|---|
| **GAME(0) / MAE** | **`3.572`** | `13.253` | `3.25 – 3.93` |
| **GAME(1)** | **`5.676`** | `24.949` | `5.31 – 6.04` |
| **GAME(2)** | **`8.010`** | `34.900` | `7.64 – 8.41` |
| **GAME(3)** | **`12.545`** | `41.834` | `12.06 – 13.01` |
| **RMSE** | **`5.051`** | `17.009` | — |
| **Bias** | `-1.664` | `-1.107` | — |
| **Relative Error** | `0.090` | `0.335` | — |
| **R2** | `0.900` | `-0.135` | — |

### Analisis Kesalahan per Tingkat Kepadatan (`reports/test_by_density.csv`)
- **Kepadatan Rendah (`152` gambar, rata-rata GT `24.49`):** `MAE = 2.222`, `bias = +0.356`, `rel_error = 0.090`.
- **Kepadatan Sedang (`133` gambar, rata-rata GT `37.70`):** `MAE = 3.601`, `bias = -1.873`, `rel_error = 0.095`.
- **Kepadatan Tinggi (`136` gambar, rata-rata GT `58.20`):** `MAE = 5.051`, `bias = -3.717`, `rel_error = 0.086` (*under-counting* absolut meningkat seiring bertambahnya jumlah kendaraan dan *occlusion*, sementara kesalahan relatif tetap sekitar `8.6%–9.5%`; lihat pula galat per scene pada [`reports/test_by_scene.csv`](reports/test_by_scene.csv)).

### Grafik & Contoh Prediksi Eksperimen (`assets/plots/` & `assets/examples/`)

![Ringkasan Dataset TRANCOS v3](assets/plots/01_dataset_overview.png)
*Distribusi jumlah kendaraan dalam ROI per split, rata-rata hitungan per scene/ROI, dan fraksi luas ROI (`assets/plots/01_dataset_overview.png`).*

![Kurva Pelatihan CSRNet vs MobileDensity](assets/plots/02_learning_curves.png)
*Kurva train loss dan validation GAME(0) selama pelatihan dibanding uniform baseline (`assets/plots/02_learning_curves.png`).*

![Evaluasi Final Held-Out Test](assets/plots/03_test_evaluation.png)
*Scatter plot prediksi vs ground truth, perbandingan GAME(0–3) terhadap uniform baseline, dan histogram galat bertanda pada test set (`assets/plots/03_test_evaluation.png`).*

![Sampel Ground Truth & ROI](assets/examples/ground_truth_samples.png)
*Contoh anotasi titik ground truth di dalam area ROI aktif pada dataset TRANCOS (`assets/examples/ground_truth_samples.png`).*

![Prediksi Acak pada Test Set](assets/examples/test_random_predictions.png)
*Contoh heatmap kepadatan prediksi model champion pada sampel acak split test (`assets/examples/test_random_predictions.png`).*

![Kasus Galat Terbesar pada Test Set](assets/examples/test_worst_cases.png)
*Inspeksi gambar dengan galat absolut terbesar pada split test untuk analisis kemacetan ekstrem (`assets/examples/test_worst_cases.png`).*

### Tangkapan Layar Aplikasi (`assets/screenshots/`)
<!-- AUTO_SCREENSHOTS_START -->
![TrafficFlow Counter Screenshot 1](assets/screenshots/Screenshot%202026-12-14%20174512.png)
*Tangkapan layar 1 (ssets/screenshots/Screenshot 2026-12-14 174512.png).*

![TrafficFlow Counter Screenshot 2](assets/screenshots/Screenshot%202026-12-14%20174526.png)
*Tangkapan layar 2 (ssets/screenshots/Screenshot 2026-12-14 174526.png).*

![TrafficFlow Counter Screenshot 3](assets/screenshots/Screenshot%202026-12-14%20174542.png)
*Tangkapan layar 3 (ssets/screenshots/Screenshot 2026-12-14 174542.png).*

![TrafficFlow Counter Screenshot 4](assets/screenshots/Screenshot%202026-12-14%20174548.png)
*Tangkapan layar 4 (ssets/screenshots/Screenshot 2026-12-14 174548.png).*

<!-- AUTO_SCREENSHOTS_END -->

---

## 9. Artefak Model, Checksum, Backend API, Frontend & Struktur Aktual

### Artefak Model & Validasi ONNX
Folder `models/` **tidak di-ignore oleh Git**. `models/traffic_counter.onnx` (`65.06 MB`) dikelola via **Git LFS** (`.gitattributes`), sedangkan `csrnet.pt`, `mobile_density.pt`, dan `model_metadata.json` tersimpan di repository. Berdasarkan [`reports/onnx_validation.json`](reports/onnx_validation.json), paritas ONNX vs PyTorch pada 20 gambar test mencapai `max_abs_density_diff = 1.937e-7`, `max_abs_count_diff = 7.629e-6` (`passed = True`), dan median latensi ONNX CPU `1073.35 ms` (1 gambar, forward model pada mesin benchmark notebook).

### Endpoint Backend FastAPI (`backend/app/`) & Konsol Frontend (`frontend/src/`)
- **Endpoint API (`6/6 pytest` lulus):** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/count` (multipart `file`, opsional `roi_mask`, `roi_polygon` JSON `[x, y]` ternormalisasi, `scale_factor`, `heatmap_alpha`), dan `GET /api/v1/analytics/overview` (CSV/JSON laporan dibatasi maks `200` baris + daftar `plots`/`examples`), ditambah `/static/plots` dan `/static/examples`.
- **Konsol Frontend (`http://localhost:5173`):** 3 tab (*ROI Density Counter* dengan editor klik poligon ROI, *Undo Point*, *Road Preset*, *Upload Mask*, *Full Frame*, slider *Scale* & *Opacity*, 4 mode tampilan termasuk *Split Wipe*, breakdown 4 kuadran `GAME-1`, & *Session Log* + *Export CSV*; *GAME Benchmark & Error Analysis*; serta *Plots & Evidence* dengan lightbox zoom).

### Struktur Repository Aktual
```text
trafficflow-counter/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .gitattributes
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day59_trafficflow_counter.ipynb
├── models/
│   ├── README.md
│   ├── traffic_counter.onnx            # Champion CSRNet ONNX (Git LFS)
│   ├── csrnet.pt
│   ├── mobile_density.pt
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   └── ... (berkas audit, split, validasi, test, error & manifest)
├── assets/
│   ├── README.md
│   ├── plots/                          # 3 grafik evaluasi PNG
│   ├── examples/                       # 3 gambar ground truth & heatmap PNG
│   ├── screenshots/
│   └── diagrams/                       # inference_pipeline.mmd
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/ (main.py, api/, core/, inference/, schemas/, services/)
│   └── tests/ (test_api.py)
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (App.tsx, main.tsx, pages/, services/, styles/, types/)
├── docs/
│   ├── README.md
│   ├── id/ (11 berkas dokumentasi lengkap Bahasa Indonesia)
│   └── en/ (11 berkas dokumentasi lengkap English)
└── scripts/
    ├── README.md
    └── run_dev.ps1
```

---

## 10. Instalasi, Reproducibility, Backup, Disaster Recovery & Pengujian (Windows PowerShell)

### Prasyarat Hardware & Software
- **OS & Shell:** Windows 10/11 (PowerShell 5.1+ / 7+), Linux, atau macOS.
- **Software:** Python `3.11+`, Node.js `18+` & `npm`, Git + **Git LFS**.
- **Hardware:** CPU multi-core (RAM `>= 4 GB`); GPU CUDA opsional untuk pelatihan ulang notebook.

### Unduh Model, Verifikasi Checksum, Setup, Uji & Jalankan Tanpa Training Ulang
```powershell
git lfs install
git clone https://github.com/MENSTRUE/trafficflow-counter.git
cd trafficflow-counter
git lfs pull

# 1. Verifikasi SHA-256 artefak model (bandingkan dengan reports\artifact_manifest.json)
Get-FileHash models\traffic_counter.onnx, models\csrnet.pt, models\mobile_density.pt -Algorithm SHA256 |
    Select-Object @{Name="File";Expression={(Split-Path $_.Path -Leaf)}}, Hash | Format-Table -AutoSize

# 2. Setup Backend & Jalankan Automated Tests (6/6)
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

# 3. Setup Frontend & Jalankan Production Build
cd frontend
npm install
npm run build
cd ..

# 4. Jalankan Backend (:8000) & Frontend (:5173)
.\scripts\run_dev.ps1
```

### Backup & Disaster Recovery
- **Kode, Notebook, Laporan & Checkpoint `.pt`:** Tersimpan di GitHub (`https://github.com/MENSTRUE/trafficflow-counter.git`).
- **Model ONNX (`traffic_counter.onnx`, `65.06 MB`):** Tersimpan melalui **Git LFS**; simpan cadangan lokal `models/` dan `reports/artifact_manifest.json` untuk pemulihan cepat jika kuota LFS tercapai.
- **Pemulihan Total:** Clone repository -> `git lfs pull` -> cocokkan SHA-256 dengan `reports/artifact_manifest.json` -> bangun ulang `backend\.venv` dan `frontend\node_modules` -> pastikan `6/6 pytest` dan `npm run build` lulus.

---

## 11. Keterbatasan, Keamanan, Roadmap, Troubleshooting & FAQ

### Keterbatasan Utama, Batasan Klaim & Keamanan
1. **Batas Klaim Ketat:** Hanya menghitung jumlah kendaraan per gambar di dalam ROI; **bukan** pengukur *flow* per waktu, kecepatan, antrean, lokalisasi per objek, atau generalisasi lintas-kamera.
2. **Sensitivitas Kepadatan Tinggi:** Pada kepadatan tinggi (`mean_gt = 58.20`), `MAE` naik menjadi `5.051` dengan *under-counting bias* `-3.717`.
3. **Keamanan & Privasi:** Gambar dan masker ROI diproses di RAM (`io.BytesIO`) tanpa disimpan ke disk server. Prototipe lokal ini belum memiliki autentikasi API, *rate limiting*, TLS, atau Docker.

### Roadmap Prioritas
- **P0:** Simpan tangkapan layar UI ke `assets/screenshots/` dan verifikasi tampilan galeri.
- **P1:** Jika diperlukan studi lanjutan, gunakan dataset berlabel ID kamera untuk evaluasi lintas-kamera dan data video berlabel waktu untuk *traffic flow*.
- **P2:** Tambah autentikasi API, `Dockerfile` + `docker-compose.yml`, dan GitHub Actions CI (`pytest` + `npm run build`).

### Troubleshooting Ringkas & FAQ
- **Hitungan di luar area jalan ikut masuk?** Gunakan mode **Draw Polygon** atau **Upload Mask** untuk membatasi area ROI ke lajur jalan saja.
- **Port `8000` atau `5173` bentrok?** Skrip `run_dev.ps1` atau perintah pembersihan port akan membebaskan port lama sebelum menjalankan server baru.
- **File `models/traffic_counter.onnx` kecil (~130 B)?** Jalankan `git lfs install` dan `git lfs pull`.
- **Detail lengkap:** Lihat [`docs/id/troubleshooting.md`](docs/id/troubleshooting.md) dan [`docs/id/limitations.md`](docs/id/limitations.md).

---

## 12. Lisensi, Atribusi & Referensi

- **Lisensi Kode Repository:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
- **Atribusi Dataset & Makalah:** Guerrero-Gómez-Olmedo et al., *"Extremely Overlapping Vehicle Counting"*, IbPRIA 2015 ([TRANCOS Dataset — GRAM UAH](https://gram.web.uah.es/data/datasets/trancos/index.html) | [TRANCOS Archive](http://agamenon.tsc.uah.es/Personales/rlopez/data/trancos)). Periksa ketentuan penggunaan resmi sebelum redistribusi.
- **Dokumentasi Lengkap:**
  - Bahasa Indonesia: [`docs/id/README.md`](docs/id/README.md)
  - English: [`docs/en/README.md`](docs/en/README.md)
  - Aturan AI Agent: [`AGENTS.md`](AGENTS.md)

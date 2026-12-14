# Dataset Card & Provenance — TrafficFlow Counter (TRANCOS v3)

## 1. Identitas, Sumber Resmi & Lisensi
- **Dataset:** **TRANCOS v3** (*TRaffic ANd COngestionS* — Guerrero-Gómez-Olmedo et al., IbPRIA 2015).
- **Tautan Resmi:**
  - Portal dataset: [GRAM UAH — TRANCOS Dataset](https://gram.web.uah.es/data/datasets/trancos/index.html)
  - Arsip data & kode: [TRANCOS Dataset & Source Code (GRAM UAH)](http://agamenon.tsc.uah.es/Personales/rlopez/data/trancos)
  - Publikasi: [Extremely Overlapping Vehicle Counting (IbPRIA 2015)](https://gram.web.uah.es/data/publications/ibpria2015-guerrero.pdf)
- **Lisensi & Atribusi:** Citra berasal dari kamera pengawas publik *Dirección General de Tráfico* (DGT Spanyol) untuk keperluan riset ilmiah. Wajib mencantumkan atribusi kepada Guerrero-Gómez-Olmedo et al. (IbPRIA 2015) serta memeriksa ketentuan penggunaan resmi pada laman sumber (*lisensi redistribusi turunan belum diverifikasi terpisah di luar catatan notebook*).

## 2. Audit Integritas, Split Resmi & Keterbatasan Leakage/Scene
- Dari [`../../reports/dataset_audit.json`](../../reports/dataset_audit.json) dan [`../../reports/split_summary.csv`](../../reports/split_summary.csv): `1,244` gambar (`640x480`), `1,244` `dots.png` (`46,715` titik total; `46,710` titik dalam ROI `mask.mat`), split resmi `train` (`403` gambar, `13,535` kendaraan), `val` (`420` gambar, `16,523` kendaraan), dan `test` (`421` gambar, `16,652` kendaraan).
- File `traffic_counts_datasd.csv` (`2,670` baris) dicatat di [`../../reports/auxiliary_csv_audit.json`](../../reports/auxiliary_csv_audit.json) sebagai data terpisah yang **tidak** dipakai melatih/menguji model.
- Dari [`../../reports/leakage_audit.json`](../../reports/leakage_audit.json): nama file tidak memuat ID kamera dan `roi_id` unik per gambar (`1,244`), sehingga tumpang-tindih *scene* tidak dapat disimpulkan dari ROI; literatur melaporkan *scene* yang sama dapat muncul di `train` dan `test`, sehingga generalisasi lintas-kamera tidak diklaim.

## 3. Penyimpanan & Cara Memperoleh Kembali
- Dataset mentah tidak disimpan di Git (`datasets/` dilarang di root).
- Unduh dari [GRAM UAH — TRANCOS Dataset](https://gram.web.uah.es/data/datasets/trancos/index.html) atau arsip input yang digunakan pada [`../../notebooks/day59_trafficflow_counter.ipynb`](../../notebooks/day59_trafficflow_counter.ipynb).

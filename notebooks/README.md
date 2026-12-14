# Notebooks — TrafficFlow Counter (Day 59)

Direktori ini menyimpan notebook eksperimen *end-to-end* untuk penghitungan kendaraan pada kemacetan menggunakan *density-map regression* pada dataset **TRANCOS v3**.

## Daftar Notebook
| File | Deskripsi |
|---|---|
| [`day59_trafficflow_counter.ipynb`](day59_trafficflow_counter.ipynb) | Audit `1,244` gambar TRANCOS v3, audit CSV tambahan (`traffic_counts_datasd.csv`), pembuatan *GT density map* `8x8` (`sigma_at_640=8.0`, `density_scale=100.0`), split resmi (`403/420/421`), audit leakage/proksi ROI, *uniform density baseline*, pelatihan `csrnet` & `mobile_density`, seleksi champion & kalibrasi skala (`1.015`) pada `val`, evaluasi `test` + *bootstrap 95% CI*, error analysis per kepadatan & scene, ekspor `traffic_counter.onnx`, serta pembuatan laporan & visual. |

## Reproducibility
1. Konfigurasi eksperimen tercatat pada [`../reports/experiment_config.json`](../reports/experiment_config.json).
2. Untuk menjalankan aplikasi web lokal tanpa melatih ulang, gunakan artefak siap pakai di `models/` (`git lfs pull`).

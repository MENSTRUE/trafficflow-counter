# Evaluasi & Analisis Error — TrafficFlow Counter

## 1. Hasil Held-Out Test (`421` Gambar, `16,652` Kendaraan)
Dari [`../../reports/test_metrics.json`](../../reports/test_metrics.json) dan [`../../reports/test_summary.csv`](../../reports/test_summary.csv):
- `csrnet` mencapai `GAME(0) = 3.572`, `GAME(1) = 5.676`, `GAME(2) = 8.010`, `GAME(3) = 12.545`, `RMSE = 5.051`, `bias = -1.664`, `rel_error = 0.090`, dan `R2 = 0.900`, mengungguli *uniform density baseline* (`GAME(0) = 13.253`, `R2 = -0.135`).

## 2. Analisis per Kepadatan & Scene
- **Per Tingkat Kepadatan ([`../../reports/test_by_density.csv`](../../reports/test_by_density.csv)):** `rendah` (`MAE = 2.222`, `bias = +0.356`), `sedang` (`MAE = 3.601`, `bias = -1.873`), dan `tinggi` (`MAE = 5.051`, `bias = -3.717`).
- **Per Scene/ROI ([`../../reports/test_by_scene.csv`](../../reports/test_by_scene.csv)):** Galat absolut terbesar terjadi pada adegan dengan jumlah kendaraan tinggi (`mean_gt` `39–92` kendaraan) di mana tumpang-tindih antar-kendaraan paling padat.

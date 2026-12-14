# Model Card — TrafficFlow Counter (`csrnet` / `traffic_counter.onnx`)

## 1. Identitas & Intended Use
- **Model Champion:** `csrnet` diekspor ke `models/traffic_counter.onnx` (`65.06 MB`, Git LFS), dengan pembanding `mobile_density` (`models/mobile_density.pt`).
- **Intended Use:** Estimasi jumlah kendaraan per gambar di dalam ROI pada citra kemacetan jalan raya (`640x480` RGB).
- **Out-of-Scope Use:** Bukan pengukuran arus lalu lintas per waktu (*flow*), kecepatan, antrean, deteksi per objek, atau sistem keselamatan/generalisasi lintas-kamera.

## 2. Input, Output & Performa Held-Out Test (`421` Gambar)
- **Input:** `float32` `(N, 3, 480, 640)` RGB `[0.0, 1.0]`.
- **Output:** *Density map* `(N, 1, 60, 80)` -> *upsample bilinear* `480x640` -> `/64` -> `*ROI` -> `sum` -> `*1.015`.
- **Test Metrics:** `GAME(0) / MAE = 3.572` (`95% CI: 3.25 – 3.93`), `GAME(1) = 5.676`, `GAME(2) = 8.010`, `GAME(3) = 12.545`, `RMSE = 5.051`, `R2 = 0.900`, `rel_error = 0.090`.
- **ONNX Parity:** `max_abs_density_diff = 1.94e-7`, `max_abs_count_diff = 7.63e-6`, `median_ms_cpu = 1073.35 ms` (1 gambar, forward model pada benchmark notebook).

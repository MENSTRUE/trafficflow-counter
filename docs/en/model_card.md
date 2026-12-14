# Model Card — TrafficFlow Counter (`csrnet` / `traffic_counter.onnx`)

## 1. Identity & Intended Use
- **Champion Model:** `csrnet` exported to `models/traffic_counter.onnx` (`65.06 MB`, Git LFS), benchmarked against `mobile_density` (`models/mobile_density.pt`).
- **Intended Use:** Vehicle count estimation per image inside the ROI on congested road imagery (`640x480` RGB).
- **Out-of-Scope Use:** Not temporal traffic flow, speed, queue length, per-vehicle detection, or safety/cross-camera generalization.

## 2. Inputs, Outputs & Held-Out Test Performance (`421` Images)
- **Input:** `float32` `(N, 3, 480, 640)` RGB `[0.0, 1.0]`.
- **Output:** Density map `(N, 1, 60, 80)` -> bilinear upsample `480x640` -> `/64` -> `*ROI` -> `sum` -> `*1.015`.
- **Test Metrics:** `GAME(0) / MAE = 3.572` (`95% CI: 3.25 – 3.93`), `GAME(1) = 5.676`, `GAME(2) = 8.010`, `GAME(3) = 12.545`, `RMSE = 5.051`, `R2 = 0.900`, `rel_error = 0.090`.
- **ONNX Parity:** `max_abs_density_diff = 1.94e-7`, `max_abs_count_diff = 7.63e-6`, `median_ms_cpu = 1073.35 ms` (batch 1 forward pass on notebook benchmark host).

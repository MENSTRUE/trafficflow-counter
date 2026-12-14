# Arsitektur Sistem — TrafficFlow Counter

## 1. Backend FastAPI (`backend/app/`)
- **Startup (`lifespan`):** Memuat `models/model_metadata.json` dan `models/traffic_counter.onnx` ke `onnxruntime.InferenceSession` (`CPUExecutionProvider`).
- **Inferensi (`inference/density_onnx_runtime.py`):** Menerima gambar + masker/poligon ROI (atau *full frame*), menjalankan ONNX pada `640x480` RGB `[0, 1]`, melakukan *upsample* `480x640 -> /64 -> *ROI -> sum -> *scale`, menghitung pembagian 4 kuadran (`GAME-1`), serta mengembalikan *heatmap overlay*, *pure heatmap*, dan *ROI preview* dalam format PNG Base64.
- **Endpoint:** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/count`, `GET /api/v1/analytics/overview`.

## 2. Frontend React (`frontend/src/`)
- Konsol 3 tab (*ROI Density Counter*, *GAME Benchmark & Error Analysis*, *Plots & Evidence*) berbasis React 18, TypeScript strict, Tailwind CSS, dan Recharts.

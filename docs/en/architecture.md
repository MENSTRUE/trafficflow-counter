# System Architecture — TrafficFlow Counter

## 1. FastAPI Backend (`backend/app/`)
- **Startup (`lifespan`):** Loads `models/model_metadata.json` and `models/traffic_counter.onnx` into `onnxruntime.InferenceSession` (`CPUExecutionProvider`).
- **Inference (`inference/density_onnx_runtime.py`):** Accepts an image + ROI polygon/mask (or full frame), runs ONNX on `640x480` RGB `[0, 1]`, upsamples `480x640 -> /64 -> *ROI -> sum -> *scale`, computes 4-quadrant breakdown (`GAME-1`), and returns Base64 PNG overlays (*heatmap overlay*, *pure heatmap*, *ROI preview*).
- **Endpoints:** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/count`, `GET /api/v1/analytics/overview`.

## 2. React Frontend (`frontend/src/`)
- Three-tab console (*ROI Density Counter*, *GAME Benchmark & Error Analysis*, *Plots & Evidence*) built with React 18, TypeScript strict, Tailwind CSS, and Recharts.

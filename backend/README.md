# Backend — TrafficFlow Counter API (Day 59)

Layanan inferensi **FastAPI** berbasis **ONNX Runtime** (`traffic_counter.onnx`) untuk penghitungan kendaraan berbasis *density map* di dalam ROI.

## Arsitektur Modul (`backend/app/`)
- `main.py`: Inisialisasi FastAPI, *lifespan* pemuatan `traffic_counter.onnx` + `model_metadata.json`, CORS (`localhost:5173–5177`), dan *mount* `/static/plots` serta `/static/examples`.
- `core/config.py` & `core/logging.py`: Pengaturan `pydantic-settings` dan logger.
- `inference/density_onnx_runtime.py`: *Resize bilinear* `640x480` RGB `[0, 1]`, inferensi ONNX CPU, *upsample bilinear* `480x640 -> /64 -> *ROI -> sum -> *scale`, breakdown 4 kuadran (`GAME-1`), dan render *Jet heatmap overlay* + *ROI preview* PNG Base64.
- `schemas/traffic.py` & `services/traffic_service.py`: Skema Pydantic dan pembacaan laporan/aset.
- `api/routes/health.py` & `api/routes/traffic.py`: Endpoint REST.

## Endpoint API
| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/health` | Status ONNX, arsitektur `csrnet`, dimensi `480x640`, skala `1.015`, dan checkpoint. |
| `GET` | `/api/v1/model-info` | Metadata lengkap, bentuk tensor input/output, dan daftar checkpoint. |
| `POST` | `/api/v1/count` | Multipart form (`file`, opsional `roi_mask`, `roi_polygon`, `scale_factor`, `heatmap_alpha`). |
| `GET` | `/api/v1/analytics/overview` | Cuplikan CSV/JSON dari `reports/` serta daftar `plots` dan `examples`. |

## Setup, Pengujian & Jalankan (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
*Hasil uji terverifikasi:* **6/6 tests passed**.

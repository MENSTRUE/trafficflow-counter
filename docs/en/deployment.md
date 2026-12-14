# Deployment & Readiness — TrafficFlow Counter

## 1. Maturity Status
Local research prototype — **not production-ready**.

## 2. Environment Configuration (`.env.example`)
- `APP_ENV=development`, `MODEL_DIR=./models`, `REPORTS_DIR=./reports`, `ASSETS_DIR=./assets`, `API_HOST=0.0.0.0`, `API_PORT=8000`, `CORS_ORIGINS=http://localhost:5173,...`, `VITE_API_BASE_URL=http://localhost:8000`.

## 3. Security & Readiness Checklist
- Images and ROI masks are processed in RAM (`io.BytesIO`) without disk persistence; inputs and parameter bounds are validated (`HTTP 422`).
- Lacks API authentication, rate limiting, TLS, and Docker/CI.
- **Pre-production checklist:** archive UI screenshots under `assets/screenshots/`, add API auth + upload limits + HTTPS + Docker/CI.

# Deployment & Kesiapan Produksi — TrafficFlow Counter

## 1. Status Kesiapan
Prototipe riset lokal (*local prototype*) — **belum production-ready**.

## 2. Konfigurasi Lingkungan (`.env.example`)
- `APP_ENV=development`, `MODEL_DIR=./models`, `REPORTS_DIR=./reports`, `ASSETS_DIR=./assets`, `API_HOST=0.0.0.0`, `API_PORT=8000`, `CORS_ORIGINS=http://localhost:5173,...`, `VITE_API_BASE_URL=http://localhost:8000`.

## 3. Keamanan & Checklist Kesiapan
- Gambar dan masker ROI diproses di RAM (`io.BytesIO`) tanpa disimpan ke disk; input & parameter divalidasi (`HTTP 422`).
- Belum dilengkapi autentikasi API, *rate limiting*, TLS, atau Docker/CI.
- **Checklist sebelum produksi:** simpan tangkapan layar ke `assets/screenshots/`, tambahkan autentikasi API + batas ukuran upload + HTTPS + Docker & CI.

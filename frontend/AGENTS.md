# frontend/AGENTS.md — TrafficFlow Counter

Aturan khusus pengembangan frontend React + TypeScript (`frontend/`):
- **Integrasi Nyata & Batas Klaim:** Seluruh inferensi, ROI, metrik GAME/error, dan aset visual wajib terhubung ke `API_BASE` (`http://localhost:8000`) dengan batas klaim TRANCOS yang jelas.
- **Tanpa Emoji & Type Strict:** Dilarang menggunakan emoji di kode maupun UI; pertahankan `strict: true` dan pastikan `npm run build` lolos tanpa error.

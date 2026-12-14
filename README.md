# Day 59/100 — TrafficFlow Counter

Penghitungan jumlah kendaraan pada kondisi kemacetan menggunakan *density-map regression* (**CSRNet** vs **MobileDensity**, champion diekspor ke `models/traffic_counter.onnx`) pada dataset **TRANCOS v3**, dengan protokol resmi ROI dan metrik **GAME(0–3)**.

- **Repository:** `https://github.com/MENSTRUE/trafficflow-counter.git`
- **Status:** Phase 0 — Struktur repository standar diinisialisasi; notebook, artefak model, laporan, backend, dan frontend belum diintegrasikan.
- **Batas Klaim:** Menghitung jumlah kendaraan per gambar di dalam ROI; **bukan** pengukuran arus lalu lintas (flow/waktu), kecepatan, antrean, lokalisasi tiap kendaraan, atau generalisasi lintas-kamera.
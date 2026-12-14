# Dokumentasi Bahasa Indonesia — TrafficFlow Counter (Day 59)

Dokumentasi teknis lengkap **TrafficFlow Counter** (*100 Days of Projects — Day 59*) untuk penghitungan jumlah kendaraan pada kemacetan berbasis *density-map regression* pada **TRANCOS v3** dengan protokol ROI dan metrik **GAME(0–3)**.

## Peta Bacaan
1. **[Dataset Provenance & Card](dataset_provenance.md)** — Sumber resmi TRANCOS v3, audit anotasi/ROI, split `403/420/421`, dan batas proksi scene.
2. **[Metodologi](methodology.md)** — Gaussian density map `8x8`, metrik GAME(0–3), dan pasca-pemrosesan ROI.
3. **[Eksperimen](experiments.md)** — Perbandingan `csrnet`, `mobile_density`, dan *uniform density baseline*.
4. **[Model Card](model_card.md)** — Intended use, kontrak ONNX (`traffic_counter.onnx`), metrik test, dan batasan.
5. **[Evaluasi](evaluation.md)** — Hasil `test` (`GAME(0) = 3.572`, `R2 = 0.900`), galat per kepadatan, dan galat per scene.
6. **[Arsitektur](architecture.md)** — Pipeline FastAPI + ONNX Runtime dan konsol React dengan editor poligon ROI.
7. **[Reproducibility & Pemulihan](reproducibility.md)** — Setup lokal, Git LFS, checksum, backup, dan *disaster recovery*.
8. **[Deployment](deployment.md)** — Konfigurasi `.env`, keamanan, dan *production readiness checklist*.
9. **[Keterbatasan](limitations.md)** — Batasan klaim ketat (bukan flow/kecepatan/antrean, bukan deteksi per objek, bukan lintas-kamera).
10. **[Troubleshooting](troubleshooting.md)** — Solusi masalah umum di PowerShell dan aplikasi web.

> English version: [`docs/en/README.md`](../en/README.md) | Ringkasan utama: [`README.md`](../../README.md)

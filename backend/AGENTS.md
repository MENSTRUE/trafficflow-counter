# backend/AGENTS.md — TrafficFlow Counter

Aturan khusus pengembangan backend FastAPI (`backend/`):
- **Kontrak ONNX (`traffic_counter.onnx`):** Muat `models/model_metadata.json` dan `models/traffic_counter.onnx` via `onnxruntime.InferenceSession` (`CPUExecutionProvider`). Terapkan *resize bilinear* `640x480` RGB `[0, 1]`, *upsample bilinear* ke `480x640`, bagi `64`, kalikan ROI, jumlahkan, lalu kalikan `scale_factor`.
- **Validasi & Keamanan:** Tolak gambar kosong/korup, poligon/masker ROI tidak valid, atau parameter di luar rentang dengan HTTP `422`. Proses berkas hanya di RAM (`io.BytesIO`).
- **Pengujian:** Setiap perubahan pada `backend/app/` wajib lulus `.\backend\.venv\Scripts\python.exe -m pytest backend\tests -v`.

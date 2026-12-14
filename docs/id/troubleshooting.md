# Troubleshooting — TrafficFlow Counter

| Gejala | Penyebab | Solusi |
|---|---|---|
| Hitungan mencakup area di luar jalan | Mode ROI masih `Full Frame` atau poligon terlalu lebar. | Gunakan **Draw Polygon** atau **Upload Mask** untuk membatasi ROI ke area jalan. |
| Port `8000` atau `5173` bentrok | Proses server lama masih berjalan. | Hentikan proses di port `8000`, `5173`, `5174` lalu jalankan `.\scripts\run_dev.ps1`. |
| `traffic_counter.onnx` berukuran kecil (~130 byte) | Pointer Git LFS belum ditarik. | Jalankan `git lfs install` dan `git lfs pull`. |
| Error `422` pada poligon ROI | Jumlah titik `< 3` atau koordinat di luar `[0, 1]`. | Klik minimal 3 titik di dalam gambar pratinjau atau klik **Road Preset**. |

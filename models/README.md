# models/

Checkpoint dan model ekspor. Dihasilkan oleh notebook Day 59 dari eksekusi nyata; tidak ada model yang dilatih ulang di luar notebook.

**Champion:** `csrnet` (dipilih di validation GAME(0)). **Skala kalibrasi:** 1.015. **Input:** `N x 3 x 480 x 640` RGB float [0,1]. **Output:** density `N x 1 x 60 x 80`; jumlah = hitungan. Pasca-pemrosesan lengkap di `model_metadata.json`. Verifikasi ONNX: `passed=True`. Checksum ada di `reports/artifact_manifest.json`.

| File | Deskripsi | Ukuran |
|---|---|---|
| `csrnet.pt` | Checkpoint PyTorch CSRNet (state_dict terbaik di validation) | 65063.0 KB |
| `mobile_density.pt` | Checkpoint PyTorch MobileDensity | 1067.1 KB |
| `model_metadata.json` | Kontrak input/output dan pasca-pemrosesan | 0.6 KB |
| `traffic_counter.onnx` | Model champion dalam ONNX (gambar -> density map) | 65062.2 KB |

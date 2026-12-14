# Models — TrafficFlow Counter (Day 59)

Direktori ini menyimpan model champion ONNX, checkpoint PyTorch, dan metadata model. **Folder ini tidak pernah di-ignore oleh Git.**

## Inventaris Artefak Model
| Berkas | Peran | Penyimpanan |
|---|---|---|
| `traffic_counter.onnx` | Model champion `csrnet` (`16,263,489` parameter, `65.06 MB`, input `[1, 3, 480, 640]`, output `[1, 1, 60, 80]`) | **Git LFS** |
| `csrnet.pt` | Checkpoint PyTorch `csrnet` terbaik di validasi (`val GAME(0) = 3.870`) | Git |
| `mobile_density.pt` | Checkpoint PyTorch `mobile_density` (`252,961` parameter, `val GAME(0) = 5.379`) | Git |
| [`model_metadata.json`](model_metadata.json) | Kontrak input/output, pasca-pemrosesan, skala kalibrasi `1.015`, dan metadata eksperimen | Git |

## Resep Inferensi Tanpa Training Ulang
1. Jalankan `git lfs pull` lalu verifikasi SHA-256 terhadap [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json).
2. *Resize bilinear* gambar RGB ke `640x480`, bagi `255.0` (`float32` `(1, 3, 480, 640)`).
3. Jalankan `onnxruntime.InferenceSession` (`CPUExecutionProvider`) -> *upsample bilinear* output ke `480x640` -> bagi `64` -> kalikan ROI -> jumlahkan -> kalikan `1.015`.

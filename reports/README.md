# Reports — TrafficFlow Counter (Day 59)

Direktori ini menyimpan berkas audit dataset, split resmi, histori pelatihan, perbandingan model, evaluasi held-out test, error analysis, validasi ONNX, dan manifest artefak.

## Kelompok Berkas Utama
| Kategori | Berkas |
|---|---|
| **Audit & Split** | `dataset_audit.json`, `image_metadata.csv`, `auxiliary_csv_audit.json`, `leakage_audit.json`, `split_summary.csv`, `artifact_manifest.json` |
| **Konfigurasi & Pelatihan** | `experiment_config.json`, `training_notes.json`, `history_csrnet.csv`, `history_mobile_density.csv` |
| **Seleksi & ONNX** | `validation_comparison.csv`, `validation_selection.json`, `onnx_validation.json` |
| **Evaluasi Test & Error** | `test_metrics.json`, `test_summary.csv`, `test_per_image.csv`, `test_by_scene.csv`, `test_by_density.csv` |

Endpoint `GET /api/v1/analytics/overview` membaca berkas CSV (maks `200` baris/file) dan JSON (<=250 KB) dari direktori ini untuk ditampilkan pada tab **GAME Benchmark & Error Analysis** di frontend.

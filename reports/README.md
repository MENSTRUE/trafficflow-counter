# reports/

Bukti eksperimen: audit data, seleksi validation, metrik test, galat per gambar, dan manifest artefak.


| File | Deskripsi | Ukuran |
|---|---|---|
| `auxiliary_csv_audit.json` | Skema CSV tambahan (tidak dipakai model) | 0.4 KB |
| `dataset_audit.json` | Audit gambar, anotasi, ROI, duplikat | 0.7 KB |
| `experiment_config.json` | Konfigurasi dan versi library | 0.8 KB |
| `history_csrnet.csv` | - | 1.8 KB |
| `history_mobile_density.csv` | - | 2.5 KB |
| `image_metadata.csv` | Metadata per gambar | 144.2 KB |
| `leakage_audit.json` | Audit split dan proksi scene (ROI) | 0.8 KB |
| `onnx_validation.json` | Paritas dan latensi ONNX | 0.3 KB |
| `split_summary.csv` | Ringkasan split | 0.2 KB |
| `test_by_density.csv` | Galat test per tingkat kepadatan | 0.2 KB |
| `test_by_scene.csv` | Galat test per scene (proksi ROI) | 17.9 KB |
| `test_metrics.json` | Metrik test held-out beserta CI | 1.0 KB |
| `test_per_image.csv` | Prediksi dan galat per gambar test | 31.6 KB |
| `test_summary.csv` | Ringkasan metrik test vs baseline | 0.4 KB |
| `training_notes.json` | Catatan training (bobot pretrained, model dilewati) | 0.1 KB |
| `validation_comparison.csv` | Perbandingan model dan baseline di validation | 0.7 KB |
| `validation_selection.json` | Champion dan skala kalibrasi (dipilih di validation) | 0.4 KB |

# Day 59 TrafficFlow Counter: Model Card

## Penggunaan
Prototipe riset untuk menghitung kendaraan per gambar pada kemacetan, di dalam ROI. Bukan pengukuran arus lalu lintas dan bukan sistem keselamatan.

## Data dan split
Official split: True

| split | images | vehicles | mean_count | scenes_roi |
|---|---|---|---|---|
| test | 421 | 16652 | 39.553 | 421 |
| train | 403 | 13535 | 33.586 | 403 |
| val | 420 | 16523 | 39.340 | 420 |

## Validasi
| model | GAME0 | GAME1 | GAME2 | GAME3 | parameters |
|---|---|---|---|---|---|
| csrnet | 3.870 | 5.818 | 8.107 | 12.672 | 16263489 |
| mobile_density | 5.379 | 7.730 | 10.159 | 15.067 | 252961 |
| baseline_uniform | 16.670 | 28.105 | 36.230 | 43.200 | 0 |

Champion: `csrnet`, scale 1.015

## Test held-out
| system | GAME0 | GAME1 | GAME2 | GAME3 | MAE | RMSE | bias | rel_error | R2 |
|---|---|---|---|---|---|---|---|---|---|
| model | 3.572 | 5.676 | 8.010 | 12.545 | 3.572 | 5.051 | -1.664 | 0.090 | 0.900 |
| baseline_uniform | 13.253 | 24.949 | 34.900 | 41.834 | 13.253 | 17.009 | -1.107 | 0.335 | -0.135 |

95% CI GAME0: 3.25 - 3.93

![Evaluation](../../assets/plots/03_test_evaluation.png)

## ONNX
Passed: True, 65.1 MB, median 1073 ms (CPU)

## Keterbatasan
- ID kamera tidak tersedia dan ROI hampir unik per gambar, sehingga tumpang-tindih scene tidak dapat disimpulkan; literatur melaporkan scene yang sama muncul di train dan test. Jangan klaim generalisasi lintas-kamera.
- ROI wajib; hitungan di luar ROI tidak bermakna.
- Density map tidak mengklaim lokalisasi tiap kendaraan.
- Arus (kendaraan per waktu) dan kecepatan tidak dievaluasi.
- traffic_counts_datasd.csv tidak dipakai.
- Periksa lisensi TRANCOS di sumber asli sebelum redistribusi.
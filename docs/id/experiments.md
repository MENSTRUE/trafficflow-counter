# Eksperimen & Pemilihan Champion — TrafficFlow Counter

## 1. Perbandingan Validasi (`420` Gambar)
Dari [`../../reports/validation_comparison.csv`](../../reports/validation_comparison.csv):
- **`csrnet`:** `GAME(0) = 3.870`, `GAME(1) = 5.818`, `GAME(2) = 8.107`, `GAME(3) = 12.672`, `RMSE = 5.156`, `R2 = 0.888` (`16,263,489` parameter).
- **`mobile_density`:** `GAME(0) = 5.379`, `GAME(1) = 7.730`, `GAME(2) = 10.159`, `GAME(3) = 15.067`, `RMSE = 7.333`, `R2 = 0.773` (`252,961` parameter).
- **`baseline_uniform`:** `GAME(0) = 16.670`, `GAME(1) = 28.105`, `GAME(2) = 36.230`, `GAME(3) = 43.200`, `RMSE = 20.211`, `R2 = -0.721`.

## 2. Pemilihan Champion & Kalibrasi Skala
`csrnet` dipilih sebagai champion berdasarkan `validation GAME(0)` terendah (`3.870`), dan faktor skala `1.015` dikunci murni pada split validasi (`validation GAME(0)` menjadi `3.856`; rujuk [`../../reports/validation_selection.json`](../../reports/validation_selection.json)).

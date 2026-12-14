# Experiments & Champion Selection — TrafficFlow Counter

## 1. Validation Comparison (`420` Images)
From [`../../reports/validation_comparison.csv`](../../reports/validation_comparison.csv):
- **`csrnet`:** `GAME(0) = 3.870`, `GAME(1) = 5.818`, `GAME(2) = 8.107`, `GAME(3) = 12.672`, `RMSE = 5.156`, `R2 = 0.888` (`16,263,489` parameters).
- **`mobile_density`:** `GAME(0) = 5.379`, `GAME(1) = 7.730`, `GAME(2) = 10.159`, `GAME(3) = 15.067`, `RMSE = 7.333`, `R2 = 0.773` (`252,961` parameters).
- **`baseline_uniform`:** `GAME(0) = 16.670`, `GAME(1) = 28.105`, `GAME(2) = 36.230`, `GAME(3) = 43.200`, `RMSE = 20.211`, `R2 = -0.721`.

## 2. Champion & Scale Calibration
`csrnet` was chosen as champion for achieving the lowest validation `GAME(0)` (`3.870`), with scale factor `1.015` tuned exclusively on validation (`val GAME(0) = 3.856`; see [`../../reports/validation_selection.json`](../../reports/validation_selection.json)).

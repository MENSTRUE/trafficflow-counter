# Evaluation & Error Analysis — TrafficFlow Counter

## 1. Held-Out Test Summary (`421` Images, `16,652` Vehicles)
From [`../../reports/test_metrics.json`](../../reports/test_metrics.json) and [`../../reports/test_summary.csv`](../../reports/test_summary.csv):
- `csrnet` achieves `GAME(0) = 3.572`, `GAME(1) = 5.676`, `GAME(2) = 8.010`, `GAME(3) = 12.545`, `RMSE = 5.051`, `bias = -1.664`, `rel_error = 0.090`, and `R2 = 0.900`, outperforming the uniform density baseline (`GAME(0) = 13.253`, `R2 = -0.135`).

## 2. Error by Congestion Density & Scene
- **By Density Bin ([`../../reports/test_by_density.csv`](../../reports/test_by_density.csv)):** `rendah` (`MAE = 2.222`, `bias = +0.356`), `sedang` (`MAE = 3.601`, `bias = -1.873`), and `tinggi` (`MAE = 5.051`, `bias = -3.717`).
- **By Scene/ROI ([`../../reports/test_by_scene.csv`](../../reports/test_by_scene.csv)):** Largest absolute errors occur in high-count scenes (`mean_gt` `39–92` vehicles) with heavy vehicle overlap.

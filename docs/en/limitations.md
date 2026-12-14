# Limitations & Claim Boundaries — TrafficFlow Counter

## 1. Strict Claim Boundaries
- **ROI Vehicle Count Per Image Only:** Does not measure traffic flow over time, speed, or queue length.
- **Not Per-Vehicle Localization:** Density maps estimate aggregate count rather than individual vehicle bounding boxes.
- **No Cross-Camera Generalization Claim:** Filenames omit camera IDs and literature reports shared scenes between `train` and `test`.
- **Unrelated CSV Excluded:** `traffic_counts_datasd.csv` is unused in model training or evaluation.

## 2. Technical & Operational Caveats
- Under-counting bias increases in high-density scenes (`test_by_density.csv`).
- Local prototype is not ready for production or real-time video streaming without further work.

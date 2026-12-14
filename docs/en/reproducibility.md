# Reproducibility, Backup & Disaster Recovery — TrafficFlow Counter

## 1. Zero-Training Inference Reproduction (Windows PowerShell)
```powershell
git lfs install
git clone https://github.com/MENSTRUE/trafficflow-counter.git
cd trafficflow-counter
git lfs pull

Get-FileHash models\traffic_counter.onnx, models\csrnet.pt, models\mobile_density.pt -Algorithm SHA256 | Format-Table -AutoSize

cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

cd frontend
npm install
npm run build
cd ..

.\scripts\run_dev.ps1
```

## 2. Notebook Reproduction & Disaster Recovery
- Re-run `notebooks/day59_trafficflow_counter.ipynb` (`seed = 42`) with TRANCOS v3 per `reports/experiment_config.json` and `reports/dataset_audit.json`.
- Keep an offline copy of `models/` (`traffic_counter.onnx` `65.06 MB`) and `reports/artifact_manifest.json` in case LFS quotas are reached, verifying SHA-256 hashes upon restore.

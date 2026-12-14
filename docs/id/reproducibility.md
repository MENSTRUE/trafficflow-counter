# Reproducibility, Backup & Disaster Recovery — TrafficFlow Counter

## 1. Reproduksi Inferensi Tanpa Training Ulang (Windows PowerShell)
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

## 2. Reproduksi Notebook & Pemulihan Bencana
- Jalankan ulang `notebooks/day59_trafficflow_counter.ipynb` (`seed = 42`) dengan dataset TRANCOS v3 sesuai `reports/experiment_config.json` dan `reports/dataset_audit.json`.
- Simpan salinan lokal `models/` (`traffic_counter.onnx` `65.06 MB`) dan `reports/artifact_manifest.json` untuk pemulihan cepat jika kuota Git LFS tercapai; cocokkan SHA-256 saat pemulihan.

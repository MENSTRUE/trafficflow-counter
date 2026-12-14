# Frontend — TrafficFlow Counter Console (Day 59)

Konsol operasional berbasis **React 18 + TypeScript (strict) + Vite 6 + Tailwind CSS + Recharts + Lucide Icons**.

## Fitur Utama (`src/pages/TrafficCounterConsole.tsx`)
1. **ROI Density Counter:** Unggah foto lalu lintas, editor klik poligon ROI interaktif (*Undo Point*, *Road Preset*, *Clear*) atau *Upload Mask* / *Full Frame*, slider *Validation Scale Multiplier* & *Density Heatmap Opacity*, 4 kartu KPI (*ROI Vehicles*, *Congestion Level*, *Full-Frame Integral*, *Active ROI Area*), 4 mode tampilan (*Heatmap + ROI*, *Split Wipe*, *Pure Density*, *ROI Mask*), breakdown 4 kuadran (`GAME-1`), serta **Session Log** + **Export CSV**.
2. **GAME Benchmark & Error Analysis:** 5 kartu KPI held-out test & ONNX, grafik batang **GAME(0–3)** vs *uniform baseline*, kurva *validation GAME(0)* (`csrnet` vs `mobile_density`), grafik galat per kepadatan (`test_by_density.csv`), dan inspektor tabel CSV.
3. **Plots & Evidence:** Galeri `assets/plots/` dan `assets/examples/` dengan lightbox zoom.

## Setup & Build (PowerShell)
```powershell
cd frontend
npm install
npm run build   # Terverifikasi: tsc -b && vite build (1995 modul, 0 error, 3.14s)
npm run dev     # Berjalan di http://localhost:5173
```

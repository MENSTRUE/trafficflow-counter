# Keterbatasan & Batasan Klaim — TrafficFlow Counter

## 1. Batasan Klaim Ketat
- **Hanya Hitungan dalam ROI per Gambar:** Tidak mengukur arus lalu lintas per waktu (*flow*), kecepatan, atau panjang antrean.
- **Bukan Lokalisasi Per Kendaraan:** *Density map* mengestimasi kepadatan/jumlah agregat, bukan *bounding box* per objek.
- **Bukan Generalisasi Lintas-Kamera:** Nama file tidak memuat ID kamera dan *scene* yang sama dapat muncul di `train` dan `test` menurut literatur.
- **Data Terpisah Tidak Dipakai:** `traffic_counts_datasd.csv` tidak digunakan dalam pelatihan maupun evaluasi.

## 2. Keterbatasan Teknis & Operasional
- *Under-counting bias* meningkat pada kepadatan tinggi (`test_by_density.csv`).
- Prototipe lokal belum siap untuk produksi atau streaming video waktu nyata tanpa pengembangan lanjutan.

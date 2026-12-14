# Metodologi Riset — TrafficFlow Counter

## 1. Density-Map Regression & Protokol GAME(0–3)
- Setiap titik anotasi kendaraan di dalam masker ROI direpresentasikan sebagai kernel Gaussian ternormalisasi (`sigma_at_640 = 8.0`) dan dijumlahkan per blok `8x8` (`60x80` pada input `480x640`), dengan skala pelatihan `100.0` dan loss MSE berbobot ROI.
- **GAME(L)** membagi citra menjadi grid `2^L x 2^L` (`4^L` sel) dan menjumlahkan galat absolut prediksi vs ground truth per sel; `GAME(0)` sama dengan `MAE`.

## 2. Arsitektur & Pasca-Pemrosesan
- **`csrnet`:** Frontend VGG16 (`features[:23]`, stride 8, pretrained ImageNet) + backend *dilated conv* (`16,263,489` parameter).
- **`mobile_density`:** Frontend MobileNetV3-Large (`features[:7]`, stride 8, pretrained ImageNet) + kepala *dilated conv* (`252,961` parameter).
- **Pasca-pemrosesan ONNX:** *Bilinear upsample* ke `480x640` -> bagi `64` -> kalikan ROI -> jumlahkan -> kalikan faktor skala (`1.015`).

# Methodology — TrafficFlow Counter

## 1. Density-Map Regression & GAME(0–3) Protocol
- Each annotated vehicle point inside the ROI mask is rendered as a normalized Gaussian kernel (`sigma_at_640 = 8.0`) and summed over `8x8` blocks (`60x80` for `480x640` input), trained with ROI-masked MSE and `density_scale = 100.0`.
- **GAME(L)** partitions the image into a `2^L x 2^L` grid (`4^L` cells) and sums absolute count errors per cell; `GAME(0)` equals `MAE`.

## 2. Architectures & Post-Processing
- **`csrnet`:** VGG16 frontend (`features[:23]`, stride 8, pretrained ImageNet) + dilated conv backend (`16,263,489` parameters).
- **`mobile_density`:** MobileNetV3-Large frontend (`features[:7]`, stride 8, pretrained ImageNet) + lightweight dilated head (`252,961` parameters).
- **ONNX Post-Processing:** Bilinear upsample to `480x640` -> divide by `64` -> multiply by ROI mask -> sum -> multiply by calibrated scale (`1.015`).

# Day 59 TrafficFlow Counter: Model Card

## Intended use
Research prototype for counting vehicles per image inside the ROI in congested scenes. Not a traffic-flow measurement and not a safety system.

## Data and split
Official split: True

| split | images | vehicles | mean_count | scenes_roi |
|---|---|---|---|---|
| test | 421 | 16652 | 39.553 | 421 |
| train | 403 | 13535 | 33.586 | 403 |
| val | 420 | 16523 | 39.340 | 420 |

## Validation
| model | GAME0 | GAME1 | GAME2 | GAME3 | parameters |
|---|---|---|---|---|---|
| csrnet | 3.870 | 5.818 | 8.107 | 12.672 | 16263489 |
| mobile_density | 5.379 | 7.730 | 10.159 | 15.067 | 252961 |
| baseline_uniform | 16.670 | 28.105 | 36.230 | 43.200 | 0 |

Champion: `csrnet`, scale 1.015

## Held-out test
| system | GAME0 | GAME1 | GAME2 | GAME3 | MAE | RMSE | bias | rel_error | R2 |
|---|---|---|---|---|---|---|---|---|---|
| model | 3.572 | 5.676 | 8.010 | 12.545 | 3.572 | 5.051 | -1.664 | 0.090 | 0.900 |
| baseline_uniform | 13.253 | 24.949 | 34.900 | 41.834 | 13.253 | 17.009 | -1.107 | 0.335 | -0.135 |

95% CI GAME0: 3.25 - 3.93

![Evaluation](../../assets/plots/03_test_evaluation.png)

## ONNX
Passed: True, 65.1 MB, median 1073 ms (CPU)

## Limitations
- Camera IDs are unavailable and ROIs are nearly unique per image, so scene overlap cannot be inferred; the literature reports shared scenes between train and test. Do not claim cross-camera generalisation.
- An ROI is required; counts outside it are not meaningful.
- Density maps do not claim per-vehicle localisation.
- Flow (vehicles per time) and speed are not evaluated.
- traffic_counts_datasd.csv is not used.
- Check the TRANCOS licence at the original source before redistribution.
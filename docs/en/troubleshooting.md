# Troubleshooting — TrafficFlow Counter

| Symptom | Cause | Fix |
|---|---|---|
| Counts include non-road regions | ROI mode is set to `Full Frame` or polygon spans outside road lanes. | Use **Draw Polygon** or **Upload Mask** to restrict the ROI to active road lanes. |
| Port `8000` or `5173` conflict | Previous server process is still listening. | Stop processes on ports `8000`, `5173`, `5174` and run `.\scripts\run_dev.ps1`. |
| `traffic_counter.onnx` is ~130 bytes | Git LFS object was not pulled. | Run `git lfs install` and `git lfs pull`. |
| `422` error on ROI polygon | Fewer than 3 vertices or coordinates outside `[0, 1]`. | Click at least 3 vertices on the preview image or click **Road Preset**. |

# English Documentation — TrafficFlow Counter (Day 59)

Complete technical documentation for **TrafficFlow Counter** (*100 Days of Projects — Day 59*), covering congested vehicle counting via density-map regression on **TRANCOS v3** following the official ROI protocol and **GAME(0–3)** metrics.

## Reading Guide
1. **[Dataset Provenance & Card](dataset_provenance.md)** — Official TRANCOS v3 links, annotation/ROI audit, `403/420/421` split, and scene proxy limits.
2. **[Methodology](methodology.md)** — `8x8` Gaussian density maps, GAME(0–3) metrics, and ROI post-processing.
3. **[Experiments](experiments.md)** — Comparison of `csrnet`, `mobile_density`, and the uniform density baseline.
4. **[Model Card](model_card.md)** — Intended use, ONNX contract (`traffic_counter.onnx`), test metrics, and limitations.
5. **[Evaluation](evaluation.md)** — Test results (`GAME(0) = 3.572`, `R2 = 0.900`), error by density bin, and per-scene error.
6. **[Architecture](architecture.md)** — FastAPI + ONNX Runtime pipeline and React console with polygon ROI editor.
7. **[Reproducibility & Recovery](reproducibility.md)** — Local setup, Git LFS, checksums, backup, and disaster recovery.
8. **[Deployment](deployment.md)** — `.env` settings, security posture, and production readiness checklist.
9. **[Limitations](limitations.md)** — Strict claim boundaries (no flow/speed/queue, no per-vehicle localization, no cross-camera claim).
10. **[Troubleshooting](troubleshooting.md)** — Common issues in PowerShell and the web console.

> Indonesian version: [`docs/id/README.md`](../id/README.md) | Main entry point: [`README.md`](../../README.md)

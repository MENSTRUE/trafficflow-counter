import base64
import io
import json
import time
from typing import Any

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("density_onnx_runtime")


def _jet_colormap(norm: np.ndarray) -> np.ndarray:
    """Vectorized Jet colormap mapping [0, 1] float array (H, W) -> uint8 RGB (H, W, 3)."""
    v = np.clip(norm, 0.0, 1.0)
    r = np.clip(1.5 - np.abs(4.0 * v - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * v - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * v - 1.0), 0.0, 1.0)
    rgb = np.stack([r, g, b], axis=-1) * 255.0
    return rgb.astype(np.uint8)


def _encode_png_data_url(rgb_uint8: np.ndarray) -> str:
    im = Image.fromarray(rgb_uint8, mode="RGB")
    buf = io.BytesIO()
    im.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def _classify_congestion(count: float) -> str:
    # TRANCOS test distribution reference: min=9, median=36, max=107
    if count < 15.0:
        return "LIGHT"
    if count < 35.0:
        return "MODERATE"
    if count < 60.0:
        return "HEAVY"
    return "SEVERE_JAM"


class DensityOnnxRuntime:
    def __init__(self) -> None:
        self.session: ort.InferenceSession | None = None
        self.input_name: str | None = None
        self.input_shape: list[Any] = []
        self.output_shape: list[Any] = []
        self.input_h: int = 480
        self.input_w: int = 640
        self.model_file: str | None = None
        self.architecture: str = "csrnet"
        self.default_scale: float = 1.015
        self.metadata: dict[str, Any] = {}
        self.available_checkpoints: list[str] = []

    def load(self) -> None:
        model_dir = settings.model_path
        if not model_dir.exists():
            logger.warning("Model directory not found: %s", model_dir)
            return

        self.available_checkpoints = sorted(
            [p.name for p in model_dir.iterdir() if p.is_file() and p.suffix in {".onnx", ".pt"}]
        )

        meta_file = model_dir / "model_metadata.json"
        if meta_file.exists():
            try:
                self.metadata = json.loads(meta_file.read_text(encoding="utf-8"))
                self._parse_metadata(self.metadata)
            except Exception as exc:
                logger.warning("Failed to parse model_metadata.json: %s", exc)

        onnx_candidates = [model_dir / "traffic_counter.onnx"] + sorted(model_dir.glob("*.onnx"))
        onnx_path = next((p for p in onnx_candidates if p.exists() and p.stat().st_size > 1024), None)
        if onnx_path is None:
            logger.warning("No valid ONNX model found in %s", model_dir)
            return

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        inp = self.session.get_inputs()[0]
        out = self.session.get_outputs()[0]
        self.input_name = inp.name
        self.input_shape = list(inp.shape)
        self.output_shape = list(out.shape)
        self.model_file = onnx_path.name

        if len(inp.shape) == 4:
            if isinstance(inp.shape[2], int) and inp.shape[2] > 0:
                self.input_h = int(inp.shape[2])
            if isinstance(inp.shape[3], int) and inp.shape[3] > 0:
                self.input_w = int(inp.shape[3])

        logger.info(
            "Loaded %s | arch=%s | input=%s %s | scale=%.4f",
            self.model_file,
            self.architecture,
            self.input_name,
            self.input_shape,
            self.default_scale,
        )

    def _parse_metadata(self, meta: dict[str, Any]) -> None:
        if isinstance(meta.get("architecture"), str):
            self.architecture = meta["architecture"]
        if isinstance(meta.get("scale"), (int, float)):
            self.default_scale = float(meta["scale"])
        inp = meta.get("input")
        if isinstance(inp, dict) and isinstance(inp.get("shape"), list) and len(inp["shape"]) == 4:
            if isinstance(inp["shape"][2], int):
                self.input_h = int(inp["shape"][2])
            if isinstance(inp["shape"][3], int):
                self.input_w = int(inp["shape"][3])

    def _build_roi_mask(
        self,
        roi_mask_bytes: bytes | None,
        roi_polygon_json: str | None,
    ) -> tuple[np.ndarray, str]:
        """Returns boolean mask (H, W) in model resolution (input_h, input_w) and mode label."""
        if roi_mask_bytes:
            with Image.open(io.BytesIO(roi_mask_bytes)) as m_im:
                gray = m_im.convert("L").resize((self.input_w, self.input_h), Image.Resampling.NEAREST)
            mask = np.asarray(gray, dtype=np.uint8) > 127
            if not mask.any():
                raise ValueError("Uploaded ROI mask image has no active white region (>127).")
            return mask, "uploaded_mask"

        if roi_polygon_json and roi_polygon_json.strip():
            pts = json.loads(roi_polygon_json)
            if not isinstance(pts, list) or len(pts) < 3:
                raise ValueError("roi_polygon must be a JSON list of at least 3 normalized [x, y] points.")
            poly_px: list[tuple[float, float]] = []
            for pt in pts:
                if not isinstance(pt, (list, tuple)) or len(pt) != 2:
                    raise ValueError("Each polygon vertex must be [x, y] in normalized [0, 1] coordinates.")
                nx = float(np.clip(float(pt[0]), 0.0, 1.0)) * (self.input_w - 1)
                ny = float(np.clip(float(pt[1]), 0.0, 1.0)) * (self.input_h - 1)
                poly_px.append((nx, ny))

            canvas = Image.new("L", (self.input_w, self.input_h), 0)
            draw = ImageDraw.Draw(canvas)
            draw.polygon(poly_px, outline=255, fill=255)
            mask = np.asarray(canvas, dtype=np.uint8) > 127
            if not mask.any():
                raise ValueError("Drawn ROI polygon has zero area.")
            return mask, "interactive_polygon"

        return np.ones((self.input_h, self.input_w), dtype=bool), "full_frame"

    def predict(
        self,
        image_bytes: bytes,
        filename: str,
        scale_factor: float | None = None,
        heatmap_alpha: float = 0.55,
        roi_mask_bytes: bytes | None = None,
        roi_polygon_json: str | None = None,
    ) -> dict[str, Any]:
        if self.session is None or self.input_name is None:
            raise RuntimeError("ONNX model is not loaded. Verify models/traffic_counter.onnx exists.")

        scale = self.default_scale if scale_factor is None else float(scale_factor)
        alpha = float(np.clip(heatmap_alpha, 0.0, 1.0))

        with Image.open(io.BytesIO(image_bytes)) as im:
            rgb_orig = im.convert("RGB")
            orig_w, orig_h = rgb_orig.size
            rgb_resized = rgb_orig.resize((self.input_w, self.input_h), Image.Resampling.BILINEAR)

        roi_mask, roi_mode = self._build_roi_mask(roi_mask_bytes, roi_polygon_json)
        roi_f = roi_mask.astype(np.float32)

        rgb_arr = np.asarray(rgb_resized, dtype=np.uint8)
        tensor = (rgb_arr.astype(np.float32) / 255.0).transpose(2, 0, 1)[None, :, :, :]
        tensor = np.ascontiguousarray(tensor, dtype=np.float32)

        t0 = time.perf_counter()
        raw_out = self.session.run(None, {self.input_name: tensor})[0]
        inference_ms = (time.perf_counter() - t0) * 1000.0

        # Output shape is [1, 1, H/8, W/8]; upsample bilinearly to (H, W) and divide by 64
        dens_8 = np.maximum(raw_out[0, 0].astype(np.float32), 0.0)
        dens_pil = Image.fromarray(dens_8, mode="F").resize(
            (self.input_w, self.input_h), Image.Resampling.BILINEAR
        )
        dens_hw = np.maximum(np.asarray(dens_pil, dtype=np.float32), 0.0) / 64.0

        raw_full_count = float(dens_hw.sum())
        dens_roi = dens_hw * roi_f
        raw_roi_count = float(dens_roi.sum())
        calibrated_roi_count = raw_roi_count * scale
        rounded_vehicles = int(round(calibrated_roi_count))

        # 2x2 Quadrant breakdown (matching GAME(1) spatial grid)
        mid_h = self.input_h // 2
        mid_w = self.input_w // 2
        quads = [
            ("Top-Left (Q1)", float(dens_roi[:mid_h, :mid_w].sum() * scale)),
            ("Top-Right (Q2)", float(dens_roi[:mid_h, mid_w:].sum() * scale)),
            ("Bottom-Left (Q3)", float(dens_roi[mid_h:, :mid_w].sum() * scale)),
            ("Bottom-Right (Q4)", float(dens_roi[mid_h:, mid_w:].sum() * scale)),
        ]
        denom = max(calibrated_roi_count, 1e-6)
        quadrant_breakdown = [
            {
                "region": name,
                "count": round(val, 2),
                "share_pct": round((val / denom) * 100.0 if calibrated_roi_count > 0.01 else 0.0, 1),
            }
            for name, val in quads
        ]

        # Build visual overlays (heatmap blended inside ROI + darkened outside ROI)
        peak_val = float(dens_roi.max()) if dens_roi.size else 0.0
        p99 = float(np.percentile(dens_roi[roi_mask], 99.2)) if roi_mask.any() else 0.0
        norm_denom = max(p99, peak_val * 0.65, 1e-6)
        norm_map = np.clip(dens_roi / norm_denom, 0.0, 1.0)
        jet_rgb = _jet_colormap(norm_map)

        base_f = rgb_arr.astype(np.float32)
        # Dim outside ROI to 32% brightness so active ROI stands out clearly
        dimmed_base = np.where(roi_mask[:, :, None], base_f, base_f * 0.32)
        active_heat = (norm_map > 0.03) & roi_mask
        eff_alpha = np.where(active_heat, alpha * (0.35 + 0.65 * norm_map), 0.0)[:, :, None]
        blended = dimmed_base * (1.0 - eff_alpha) + jet_rgb.astype(np.float32) * eff_alpha

        # Highlight ROI boundary contour in cyan
        eroded = (
            roi_mask
            & np.roll(roi_mask, 1, axis=0)
            & np.roll(roi_mask, -1, axis=0)
            & np.roll(roi_mask, 1, axis=1)
            & np.roll(roi_mask, -1, axis=1)
        )
        boundary = roi_mask & (~eroded)
        blended[boundary] = np.array([34.0, 211.0, 238.0], dtype=np.float32)

        overlay_url = _encode_png_data_url(np.clip(blended, 0, 255).astype(np.uint8))
        pure_heat_url = _encode_png_data_url(jet_rgb)

        roi_preview = dimmed_base.copy()
        roi_preview[boundary] = np.array([34.0, 211.0, 238.0], dtype=np.float32)
        roi_preview_url = _encode_png_data_url(np.clip(roi_preview, 0, 255).astype(np.uint8))

        return {
            "filename": filename,
            "image_width": orig_w,
            "image_height": orig_h,
            "model_input_hw": [self.input_h, self.input_w],
            "architecture": self.architecture,
            "roi_mode": roi_mode,
            "roi_coverage_pct": round(float(roi_mask.mean()) * 100.0, 2),
            "raw_full_count": round(raw_full_count, 2),
            "raw_roi_count": round(raw_roi_count, 2),
            "calibrated_roi_count": round(calibrated_roi_count, 2),
            "rounded_vehicles": rounded_vehicles,
            "scale_factor": round(scale, 4),
            "congestion_level": _classify_congestion(calibrated_roi_count),
            "peak_density_val": round(peak_val, 5),
            "quadrant_breakdown": quadrant_breakdown,
            "inference_ms": round(inference_ms, 2),
            "heatmap_overlay_data_url": overlay_url,
            "pure_heatmap_data_url": pure_heat_url,
            "roi_preview_data_url": roi_preview_url,
        }


runtime = DensityOnnxRuntime()

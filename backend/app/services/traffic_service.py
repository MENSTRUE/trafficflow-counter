import json
from typing import Any

import pandas as pd

from app.core.config import settings
from app.inference.density_onnx_runtime import runtime


class TrafficService:
    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if runtime.session is not None else "degraded",
            "onnx_loaded": runtime.session is not None,
            "model_file": runtime.model_file,
            "architecture": runtime.architecture,
            "input_height": runtime.input_h,
            "input_width": runtime.input_w,
            "default_scale": runtime.default_scale,
            "available_checkpoints": runtime.available_checkpoints,
        }

    def get_model_info(self) -> dict[str, Any]:
        return {
            "onnx_loaded": runtime.session is not None,
            "model_file": runtime.model_file,
            "architecture": runtime.architecture,
            "input_name": runtime.input_name,
            "input_shape": runtime.input_shape,
            "output_shape": runtime.output_shape,
            "default_scale": runtime.default_scale,
            "available_checkpoints": runtime.available_checkpoints,
            "metadata": runtime.metadata,
        }

    def get_analytics_overview(self) -> dict[str, Any]:
        reports_dir = settings.reports_path
        assets_dir = settings.assets_path

        csv_reports: dict[str, list[dict[str, Any]]] = {}
        json_reports: dict[str, Any] = {}

        if reports_dir.exists():
            for csv_file in sorted(reports_dir.glob("*.csv")):
                try:
                    df = pd.read_csv(csv_file, nrows=200)
                    df.columns = [str(c).strip() for c in df.columns]
                    df = df.where(pd.notnull(df), None)
                    csv_reports[csv_file.name] = df.to_dict(orient="records")
                except Exception:
                    continue

            for json_file in sorted(reports_dir.glob("*.json")):
                if json_file.stat().st_size > 250_000:
                    continue
                try:
                    json_reports[json_file.name] = json.loads(json_file.read_text(encoding="utf-8"))
                except Exception:
                    continue

        plots: list[str] = []
        examples: list[str] = []
        img_exts = {".png", ".jpg", ".jpeg", ".webp"}
        plots_dir = assets_dir / "plots"
        examples_dir = assets_dir / "examples"

        if plots_dir.exists():
            plots = sorted([p.name for p in plots_dir.iterdir() if p.is_file() and p.suffix.lower() in img_exts])
        if examples_dir.exists():
            examples = sorted([p.name for p in examples_dir.iterdir() if p.is_file() and p.suffix.lower() in img_exts])

        return {
            "csv_reports": csv_reports,
            "json_reports": json_reports,
            "plots": plots,
            "examples": examples,
        }


traffic_service = TrafficService()

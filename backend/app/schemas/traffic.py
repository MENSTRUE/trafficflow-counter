from typing import Any
from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    onnx_loaded: bool
    model_file: str | None
    architecture: str
    input_height: int
    input_width: int
    default_scale: float
    available_checkpoints: list[str]


class ModelInfoResponse(BaseModel):
    onnx_loaded: bool
    model_file: str | None
    architecture: str
    input_name: str | None
    input_shape: list[Any]
    output_shape: list[Any]
    default_scale: float
    available_checkpoints: list[str]
    metadata: dict[str, Any]


class QuadrantCount(BaseModel):
    region: str
    count: float
    share_pct: float


class CountResponse(BaseModel):
    filename: str
    image_width: int
    image_height: int
    model_input_hw: list[int]
    architecture: str
    roi_mode: str
    roi_coverage_pct: float
    raw_full_count: float
    raw_roi_count: float
    calibrated_roi_count: float
    rounded_vehicles: int
    scale_factor: float
    congestion_level: str
    peak_density_val: float
    quadrant_breakdown: list[QuadrantCount]
    inference_ms: float
    heatmap_overlay_data_url: str
    pure_heatmap_data_url: str
    roi_preview_data_url: str

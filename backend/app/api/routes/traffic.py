import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.inference.density_onnx_runtime import runtime
from app.schemas.traffic import CountResponse, ModelInfoResponse
from app.services.traffic_service import traffic_service

router = APIRouter(prefix="/api/v1", tags=["traffic-counter"])


@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info() -> dict:
    return traffic_service.get_model_info()


@router.post("/count", response_model=CountResponse)
async def count_vehicles(
    file: UploadFile = File(...),
    roi_mask: UploadFile | None = File(None),
    roi_polygon: str | None = Form(None),
    scale_factor: float | None = Form(None),
    heatmap_alpha: float = Form(0.55),
) -> dict:
    if scale_factor is not None and not (0.2 <= scale_factor <= 3.0):
        raise HTTPException(status_code=422, detail="scale_factor must be between 0.2 and 3.0.")
    if not (0.0 <= heatmap_alpha <= 1.0):
        raise HTTPException(status_code=422, detail="heatmap_alpha must be between 0.0 and 1.0.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=422, detail="Uploaded traffic image is empty.")

    mask_bytes: bytes | None = None
    if roi_mask is not None and roi_mask.filename:
        mask_bytes = await roi_mask.read()
        if not mask_bytes:
            mask_bytes = None

    try:
        return runtime.predict(
            image_bytes=raw_bytes,
            filename=file.filename or "traffic_frame.jpg",
            scale_factor=scale_factor,
            heatmap_alpha=heatmap_alpha,
            roi_mask_bytes=mask_bytes,
            roi_polygon_json=roi_polygon,
        )
    except (UnidentifiedImageError, json.JSONDecodeError, ValueError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/analytics/overview")
def get_analytics_overview() -> dict:
    return traffic_service.get_analytics_overview()

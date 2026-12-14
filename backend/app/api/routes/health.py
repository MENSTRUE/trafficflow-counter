from fastapi import APIRouter

from app.schemas.traffic import HealthResponse
from app.services.traffic_service import traffic_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> dict:
    return traffic_service.get_health()

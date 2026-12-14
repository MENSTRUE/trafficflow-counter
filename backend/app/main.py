from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes.health import router as health_router
from app.api.routes.traffic import router as traffic_router
from app.core.config import settings
from app.core.logging import get_logger
from app.inference.density_onnx_runtime import runtime

logger = get_logger("main")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    logger.info("Starting %s ...", settings.APP_NAME)
    runtime.load()
    yield
    logger.info("Shutting down %s ...", settings.APP_NAME)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

plots_dir = settings.assets_path / "plots"
examples_dir = settings.assets_path / "examples"
if plots_dir.exists():
    app.mount("/static/plots", StaticFiles(directory=str(plots_dir)), name="plots")
if examples_dir.exists():
    app.mount("/static/examples", StaticFiles(directory=str(examples_dir)), name="examples")

app.include_router(health_router)
app.include_router(traffic_router)

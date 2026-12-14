from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_ENV: str = "development"
    APP_NAME: str = "TrafficFlow Counter API"
    APP_VERSION: str = "1.0.0"
    MODEL_DIR: str = "./models"
    REPORTS_DIR: str = "./reports"
    ASSETS_DIR: str = "./assets"
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    CORS_ORIGINS: str = (
        "http://localhost:5173,"
        "http://localhost:5174,"
        "http://localhost:5175,"
        "http://localhost:5176,"
        "http://localhost:5177,"
        "http://127.0.0.1:5173"
    )

    @property
    def project_root(self) -> Path:
        here = Path(__file__).resolve()
        candidate = here.parents[3]
        if (candidate / "models").exists():
            return candidate
        return Path.cwd()

    @property
    def model_path(self) -> Path:
        p = Path(self.MODEL_DIR)
        return p if p.is_absolute() else (self.project_root / p).resolve()

    @property
    def reports_path(self) -> Path:
        p = Path(self.REPORTS_DIR)
        return p if p.is_absolute() else (self.project_root / p).resolve()

    @property
    def assets_path(self) -> Path:
        p = Path(self.ASSETS_DIR)
        return p if p.is_absolute() else (self.project_root / p).resolve()

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()

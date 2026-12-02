from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]
DB_DIR = BASE_DIR / "data"


class Settings(BaseSettings):
    """服务端配置，全部可由 API/.env 覆盖。"""

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env", env_file_encoding="utf-8", extra="ignore"
    )

    app_name: str = "拾野商城 API"
    host: str = "0.0.0.0"
    port: int = 8200
    api_prefix: str = "/api/v1"

    database_url: str = "sqlite:///./data/mall.db"

    jwt_secret: str = "shiye-local-dev-secret-please-change"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7

    cors_origins: str = "*"
    auto_seed: bool = True

    @property
    def resolved_database_url(self) -> str:
        """把相对 SQLite 路径固定到 API 目录，避免受启动目录影响。"""
        prefix = "sqlite:///"
        url = self.database_url
        if url.startswith(prefix):
            raw = url[len(prefix) :]
            if raw == ":memory:" or raw.startswith("/"):
                return url
            return f"{prefix}{(BASE_DIR / raw).as_posix()}"
        return url

    @property
    def cors_origin_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
DB_DIR.mkdir(parents=True, exist_ok=True)

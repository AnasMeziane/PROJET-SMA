"""Application settings utilities."""
from functools import lru_cache
import os
from pathlib import Path
from pydantic import BaseModel, Field
def _load_env_file() -> None:
    """Populate os.environ from the project-level .env when present."""

    env_path = Path(__file__).resolve().parents[2] / ".env"
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


_load_env_file()


class Settings(BaseModel):
    """Centralizes environment driven configuration."""

    db_user: str = Field(default_factory=lambda: os.getenv("DB_USER", "root"))
    db_password: str = Field(default_factory=lambda: os.getenv("DB_PASSWORD", ""))
    db_host: str = Field(default_factory=lambda: os.getenv("DB_HOST", "localhost"))
    db_port: int = Field(default_factory=lambda: int(os.getenv("DB_PORT", "3306")))
    db_name: str = Field(default_factory=lambda: os.getenv("DB_NAME", "smart_agriculture"))

    class Config:
        frozen = True


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance so the app reads env vars once."""

    return Settings()


settings = get_settings()

"""Application settings, loaded from defaults, `.env` and `DOKY_*` environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict


class ServerSettings(BaseModel):
    host: str = "127.0.0.1"
    port: int = 4321
    lan_enabled: bool = False


class PathSettings(BaseModel):
    # Relative paths resolve from the working directory (`apps/server` in development).
    data: Path = Path("../../data")
    models: Path = Path("../../models")
    web_dist: Path = Path("../web/dist")


class LlmSettings(BaseModel):
    provider: Literal["ollama", "llamacpp"] = "ollama"
    base_url: str = "http://localhost:11434"
    model: str | None = None
    embedding_model: str = "bge-m3"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="DOKY_",
        env_nested_delimiter="__",
        env_file=".env",
        env_ignore_empty=True,
    )

    server: ServerSettings = ServerSettings()
    paths: PathSettings = PathSettings()
    llm: LlmSettings = LlmSettings()


@lru_cache
def get_settings() -> Settings:
    return Settings()

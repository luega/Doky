"""App factory and `doky` entry point (see main.md)."""

from pathlib import Path

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

from doky import __version__
from doky.api.health import router as health_router
from doky.config import Settings, get_settings


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    app = FastAPI(title="Doky", version=__version__)
    app.state.settings = settings
    app.include_router(health_router, prefix="/api")
    _mount_web(app, settings.paths.web_dist)
    return app


def _mount_web(app: FastAPI, dist: Path) -> None:
    """Serve the built React app, falling back to index.html for client-side routes."""
    dist = dist.resolve()
    index = dist / "index.html"
    if not index.is_file():
        return

    @app.get("/{path:path}", include_in_schema=False)
    async def web(path: str) -> FileResponse:
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=404)
        file = (dist / path).resolve()
        if path and file.is_file() and file.is_relative_to(dist):
            return FileResponse(file)
        return FileResponse(index)


def main() -> None:
    settings = get_settings()
    uvicorn.run(
        "doky.main:create_app",
        factory=True,
        host=settings.server.host,
        port=settings.server.port,
    )

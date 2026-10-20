from typing import Literal

from fastapi import APIRouter, Request
from pydantic import BaseModel

from doky import __version__
from doky.config import Settings
from doky.llm.health import is_reachable

router = APIRouter(tags=["system"])


class LlmStatus(BaseModel):
    provider: str
    base_url: str
    model: str | None
    reachable: bool


class Health(BaseModel):
    status: Literal["ok"] = "ok"
    version: str
    llm: LlmStatus


@router.get("/health")
async def health(request: Request) -> Health:
    settings: Settings = request.app.state.settings
    return Health(
        version=__version__,
        llm=LlmStatus(
            provider=settings.llm.provider,
            base_url=settings.llm.base_url,
            model=settings.llm.model,
            reachable=await is_reachable(settings.llm.base_url),
        ),
    )

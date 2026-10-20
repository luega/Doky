"""Reachability check for the local LLM runtime."""

import httpx


async def is_reachable(base_url: str, timeout: float = 1.0) -> bool:
    """Return True if the runtime answers at `base_url` (Ollama and llama.cpp both serve `/`)."""
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.get(base_url)
    except httpx.HTTPError:
        return False
    return response.status_code < 500

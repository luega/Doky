from fastapi.testclient import TestClient

from doky.api import health as health_module
from doky.config import Settings
from doky.main import create_app


def test_health_reports_llm_status(monkeypatch):
    async def fake_is_reachable(base_url: str) -> bool:
        return base_url == "http://llm.test"

    monkeypatch.setattr(health_module, "is_reachable", fake_is_reachable)
    settings = Settings(llm={"base_url": "http://llm.test", "model": "qwen2.5:7b"})
    client = TestClient(create_app(settings))

    response = client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["llm"] == {
        "provider": "ollama",
        "base_url": "http://llm.test",
        "model": "qwen2.5:7b",
        "reachable": True,
    }


def test_empty_env_vars_are_ignored(monkeypatch):
    monkeypatch.setenv("DOKY_LLM__MODEL", "")
    assert Settings().llm.model is None

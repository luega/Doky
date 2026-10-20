from fastapi.testclient import TestClient

from doky.config import Settings
from doky.main import create_app


def make_client(tmp_path) -> TestClient:
    (tmp_path / "index.html").write_text("<html>doky</html>")
    (tmp_path / "manifest.webmanifest").write_text("{}")
    return TestClient(create_app(Settings(paths={"web_dist": tmp_path})))


def test_serves_static_files(tmp_path):
    response = make_client(tmp_path).get("/manifest.webmanifest")
    assert response.status_code == 200
    assert response.text == "{}"


def test_client_routes_fall_back_to_index(tmp_path):
    response = make_client(tmp_path).get("/archive/123")
    assert response.status_code == 200
    assert "doky" in response.text


def test_unknown_api_routes_are_not_swallowed(tmp_path):
    assert make_client(tmp_path).get("/api/nope").status_code == 404


def test_no_web_dist_means_api_only(tmp_path):
    client = TestClient(create_app(Settings(paths={"web_dist": tmp_path / "missing"})))
    assert client.get("/").status_code == 404

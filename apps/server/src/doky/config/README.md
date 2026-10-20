# config

Loads settings from defaults, a `.env` file and environment variables (prefix `DOKY_`), validated with `pydantic-settings`.
Nested keys use `__`, e.g. `DOKY_LLM__MODEL=qwen2.5:7b`. Relative paths resolve from the working directory (`apps/server` in development; the container sets absolute paths).

## Settings

| Key | Description | Default |
|---|---|---|
| `server.host` | Bind address; `0.0.0.0` only inside the container behind Caddy | `127.0.0.1` |
| `server.port` | HTTP port | `4321` |
| `server.lan_enabled` | Accept requests from other devices (with device token) | `false` |
| `paths.data` | Where documents and DB live | `../../data` (repo `data/`) |
| `paths.models` | Local model directory (llama.cpp only) | `../../models` |
| `paths.web_dist` | Built web app to serve | `../web/dist` |
| `paths.watch_folder` | Optional folder auto-imported | — |
| `llm.provider` | `ollama` \| `llamacpp` | `ollama` |
| `llm.base_url` | Runtime URL | `http://localhost:11434` |
| `llm.model` | Chat model name | — |
| `llm.embedding_model` | Embedding model name | `bge-m3` |
| `ocr.languages` | OCR languages | `en,it` |
| `security.encryption` | Encrypt data at rest | `false` |

## Files

- `settings.py` – Pydantic settings models and `get_settings()`

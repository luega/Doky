# config

Loads configuration from defaults, a local config file and environment variables, then validates it with a schema.

## Settings

| Key | Description | Default |
|---|---|---|
| `server.host` | Bind address (must stay local) | `127.0.0.1` |
| `server.port` | HTTP port | `4321` |
| `paths.data` | Where documents and DB live | `./data` |
| `paths.models` | Local model directory | `./models` |
| `paths.watchFolder` | Optional folder auto-imported | — |
| `llm.provider` | `ollama` \| `llamacpp` \| `node-llama-cpp` | `ollama` |
| `llm.model` | Chat model name | — |
| `llm.embeddingModel` | Embedding model name | — |
| `ocr.languages` | OCR languages | `eng+ita` |
| `security.encryption` | Encrypt data at rest | `false` |

## Files

- `schema` – validation schema for all settings
- `load` – merges sources and returns a typed config object

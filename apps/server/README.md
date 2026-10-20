# apps/server

Python backend of Doky (FastAPI). Runs on the desktop hub and exposes an HTTP API (with streaming) to the web app.
In production it also serves the built web app from `apps/web/dist`.

## Responsibilities

- Receive and store health documents
- Extract text and metadata (parsers, OCR)
- Classify documents and tag body regions
- Run LLM workflows as LangGraph graphs (explain, chat, classification)
- Index documents for RAG and answer questions
- Serve archive and body-map data
- Pair devices and authenticate LAN clients

## Structure

```
pyproject.toml      Dependencies and tool config (uv, ruff, pytest)
src/doky/
├── main.py         App factory and entry point (see main.md)
├── api/            HTTP routes, streaming and WebSocket handlers
├── auth/           Device pairing and device tokens
├── config/         Settings loading and validation (Pydantic)
├── storage/        Database, file store, vector store
├── ingestion/      Import pipeline: parsers + classifiers
├── archive/        Document listing, search, tags, timeline
├── agents/         LangGraph graphs (ingest_classify, explain, chat_rag)
├── llm/            Model runtime clients and prompts
├── rag/            Indexing (chunk + embed) and retrieval
└── body_map/       Body region ontology and document mapping
tests/              Unit tests (pytest)
```

## Commands

| Command | What it does |
|---|---|
| `uv sync` | Create `.venv` and install dependencies |
| `uv run doky` | Start the server on `127.0.0.1:4321` |
| `uv run uvicorn doky.main:create_app --factory --reload --port 4321` | Start with auto-reload (used by `scripts/dev.sh`) |
| `uv run pytest` | Run unit tests |
| `uv run ruff check` | Lint |

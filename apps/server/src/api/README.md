# api

HTTP routes and WebSocket handlers. Thin layer: validates input, calls the domain modules, formats output.

## Planned endpoints

### Documents / archive
- `POST /api/documents` – upload one or more files
- `GET /api/documents` – list with filters (type, date range, tag, body region, text query)
- `GET /api/documents/:id` – metadata + extracted text
- `GET /api/documents/:id/file` – original file
- `PATCH /api/documents/:id` – edit metadata, tags, body regions
- `DELETE /api/documents/:id`

### Explain (LLM)
- `POST /api/documents/:id/explain` – streamed plain-language explanation

### Chat (RAG)
- `POST /api/chat` – ask a question, streamed answer with citations
- `GET /api/conversations` / `GET /api/conversations/:id`

### Body map
- `GET /api/body-map` – body regions with document counts
- `GET /api/body-map/:regionId/documents`

### System
- `GET /api/health` – server, DB and LLM runtime status
- `GET /api/models` – available local models

## WebSocket

- `ingestion:progress` – import pipeline progress per file
- `llm:token` – streamed tokens for explain/chat

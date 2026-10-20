# api

FastAPI routers. Thin layer: validates input with Pydantic models, calls the domain modules, formats output.
The OpenAPI schema generated from these routers is the source for the web app's TypeScript types.

## Planned endpoints

### Documents / archive
- `POST /api/documents` – upload one or more files
- `GET /api/documents` – list with filters (type, date range, tag, body region, text query)
- `GET /api/documents/{id}` – metadata + extracted text
- `GET /api/documents/{id}/file` – original file
- `PATCH /api/documents/{id}` – edit metadata, tags, body regions
- `DELETE /api/documents/{id}`

### Explain (LLM)
- `POST /api/documents/{id}/explain` – streamed plain-language explanation (SSE)

### Chat (RAG)
- `POST /api/chat` – ask a question, streamed answer with citations (SSE)
- `GET /api/conversations` / `GET /api/conversations/{id}`

### Body map
- `GET /api/body-map` – body regions with document counts
- `GET /api/body-map/{region_id}/documents`

### Devices
- `POST /api/devices/pairing` – create a pairing token (localhost only)
- `POST /api/devices/pair` – exchange pairing token for a device token
- `GET /api/devices` / `DELETE /api/devices/{id}`

### System
- `GET /api/health` – server, DB and LLM runtime status *(implemented)*
- `GET /api/models` – available local models

## Streaming

- LLM tokens for explain/chat: Server-Sent Events (simple, works through Caddy and with fetch)
- `WS /api/events` – ingestion progress per file

## Files

- `health.py` – `/api/health` *(implemented)*

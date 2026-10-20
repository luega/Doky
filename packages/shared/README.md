# packages/shared

API contracts between server and web app.

## Source of truth

Pydantic models in `apps/server` define every request, response and event payload
(`Document`, `DocumentType`, `Tag`, `BodyRegion`, `Chunk`, `Citation`, `Conversation`, `Message`, `Explanation`, `LabValue`, `Device`).

## Flow

```
Pydantic models ─► FastAPI ─► openapi.json (this folder) ─► openapi-typescript ─► apps/web/src/services/api-types.ts
```

- `openapi.json` – exported by `scripts/export-openapi`, committed so contract changes show up in review
- Event names and payloads for the WebSocket are included as schemas in the same document
- Constants (supported mime types, document types, ingestion statuses) are enums in the schema

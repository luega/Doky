# Architecture

## Overview

```
 Clients (same React app, browser or installed PWA)
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
 │ desktop      │ │ phone        │ │ laptop       │
 │ localhost    │ │ LAN / Tailnet│ │ LAN / Tailnet│
 └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
        │      HTTPS + device token       │
        ▼                ▼                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │ Desktop hub (Docker Compose)                                │
 │                                                             │
 │  caddy (TLS) ──► doky (FastAPI)                             │
 │                   ├── serves web build (apps/web/dist)      │
 │                   ├── api ─► auth (pairing, device tokens)  │
 │                   ├── api ─► ingestion ─► storage (SQLite+FS)
 │                   ├── api ─► agents (LangGraph)             │
 │                   │            ├──► rag (sqlite-vec)        │
 │                   │            └──► llm ──────────┐         │
 │                   ├── archive                     │         │
 │                   └── body_map                    ▼         │
 │                                   Ollama (host or container)│
 └─────────────────────────────────────────────────────────────┘
```

## Principles

1. **Local-first** – all data and models stay on the hub. No outbound network calls except optional model downloads.
2. **Localhost by default, LAN by opt-in** – LAN access is enabled explicitly, always over HTTPS, and every request from another device needs a device token (see [ADR 0008](decisions/0008-deployment-hub-and-clients.md)).
3. **Pipeline-based ingestion** – every file goes through: detect → parse/OCR → normalize → classify → tag body parts → chunk → embed → store.
4. **Explicit agent graphs** – LLM workflows are LangGraph graphs with clear steps, suited to small local models (see [ADR 0009](decisions/0009-agents-langgraph.md)).
5. **Pluggable LLM runtime** – graphs use LangChain model interfaces; Ollama by default, llama.cpp server as an alternative.
6. **Single source of truth** – the original file is never modified; derived data (text, chunks, embeddings, tags) can always be rebuilt. API types are defined once in Pydantic and generated for the web app.

## Processes

| Mode | What runs |
|---|---|
| Development | `uvicorn` with reload on `127.0.0.1:4321`; Vite dev server on `localhost:5173` proxying `/api` |
| Hub (production) | Docker Compose: `doky` (FastAPI + built web app) behind `caddy` on 443; Ollama on the host or in Compose |

## Data flow: importing a document

1. User drops a file in the web UI (on any paired device) or in a watched folder on the hub.
2. `ingestion` detects the type and extracts text/metadata.
3. The `ingest_classify` graph assigns a document type and body regions.
4. `storage` saves the original file + metadata row.
5. `rag/indexing` chunks and embeds the text into the vector store.
6. The document appears in the archive and on the body map.

## Data flow: asking a question

1. User asks in the chat.
2. The `chat_rag` graph rewrites the question, then `rag/retrieval` finds relevant chunks (hybrid: vector + keyword).
3. Chunks are graded for relevance; if none remain, the answer says so.
4. `llm` generates an answer grounded in those chunks.
5. The answer is streamed back with citations to the source documents.

## Data flow: pairing a device

1. On the hub (localhost), the user opens Settings → Devices → "Pair a device".
2. The server creates a one-time pairing token (short-lived) and the UI shows it as a QR code, a short code and a link.
3. The new device opens the link (or types the code) over HTTPS.
4. The server exchanges the pairing token for a long-lived device token, stored on the device.
5. The device appears in the Devices list and can be revoked at any time.

See [`decisions/`](decisions/) for the reasoning behind technology choices.

# Architecture

## Overview

```
┌──────────────┐   HTTP/WebSocket   ┌───────────────────────────────────────────┐
│   apps/web   │ ◄────────────────► │               apps/server                 │
│  (browser)   │                    │                                           │
└──────────────┘                    │  api ─► ingestion ─► storage (SQLite+FS)  │
                                    │   │         │             ▲               │
                                    │   │         ▼             │               │
                                    │   ├──► rag ◄── embeddings / vector index  │
                                    │   ├──► llm (local runtime: Ollama/llama.cpp)
                                    │   ├──► archive                            │
                                    │   └──► body-map                           │
                                    └───────────────────────────────────────────┘
```

## Principles

1. **Local-first** – the server binds to `localhost` only; no outbound network calls except optional model downloads.
2. **Pipeline-based ingestion** – every file goes through: detect → parse/OCR → normalize → classify → tag body parts → chunk → embed → store.
3. **Pluggable LLM backend** – one interface, many runtimes (Ollama, llama.cpp, LM Studio, node-llama-cpp).
4. **Single source of truth** – the original file is never modified; derived data (text, chunks, embeddings, tags) can always be rebuilt.

## Data flow: importing a document

1. User drops a file in the web UI (or a watched folder).
2. `ingestion` detects the type and extracts text/metadata.
3. `ingestion/classifiers` assigns a document type (lab report, imaging, prescription…) and body regions.
4. `storage` saves the original file + metadata row.
5. `rag/indexing` chunks and embeds the text into the vector store.
6. The document appears in the archive and on the body map.

## Data flow: asking a question

1. User asks in the chat.
2. `rag/retrieval` finds the most relevant chunks (hybrid: vector + keyword).
3. `llm` generates an answer grounded in those chunks.
4. The answer is streamed back with citations to the source documents.

See [`decisions/`](decisions/) for the reasoning behind technology choices.

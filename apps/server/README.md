# apps/server

Node.js backend of Doky. Runs locally and exposes an HTTP + WebSocket API to the web app.

## Responsibilities

- Receive and store health documents
- Extract text and metadata (parsers, OCR)
- Classify documents and tag body regions
- Talk to the local LLM runtime
- Index documents for RAG and answer questions
- Serve archive and body-map data

## Structure

```
src/
├── index.md        Entry point (server bootstrap)
├── api/            HTTP routes and WebSocket handlers
├── config/         Configuration loading and validation
├── storage/        Database, file store, vector store
├── ingestion/      Import pipeline: parsers + classifiers
├── archive/        Document listing, search, tags, timeline
├── llm/            Local LLM providers and prompts
├── rag/            Indexing (chunk + embed) and retrieval
└── body-map/       Body region ontology and document mapping
```

## Planned scripts

- `dev` – start with hot reload
- `start` – start in production mode
- `test` – run unit tests

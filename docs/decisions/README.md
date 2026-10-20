# Architecture Decision Records (ADR)

Each significant technical choice is recorded here as `NNNN-title.md`.

## Template

```
# NNNN – Title
Status: proposed | accepted | superseded by NNNN
## Context
## Decision
## Consequences
```

## Decisions

| # | Topic | Decision | Record |
|---|---|---|---|
| 0001 | Backend | Python 3.12, FastAPI, Pydantic v2, uv | [0001](0001-backend-python-fastapi.md) |
| 0002 | Frontend | React + Vite (TypeScript), TanStack Router/Query, Tailwind, PWA | [0002](0002-frontend-react-vite-pwa.md) |
| 0003 | Metadata database | SQLite (SQLModel / SQLAlchemy) | to write |
| 0004 | Vector store | sqlite-vec (same DB file); LanceDB as alternative | to write |
| 0005 | LLM runtime | Ollama by default via `langchain-ollama`; llama.cpp server as alternative | to write |
| 0006 | Embedding model | bge-m3 (multilingual); nomic-embed-text as lighter option | to write |
| 0007 | OCR / layout | PaddleOCR, Tesseract as fallback; Docling for layout | to write |
| 0008 | Deployment | Desktop hub in Docker Compose + Caddy HTTPS; browser/PWA clients with device pairing | [0008](0008-deployment-hub-and-clients.md) |
| 0009 | Agent orchestration | LangGraph with explicit graphs and SQLite checkpoints | [0009](0009-agents-langgraph.md) |
| 0010 | API contracts | Pydantic models → OpenAPI → generated TypeScript types | to write |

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

## Decisions to make

| # | Topic | Candidates |
|---|---|---|
| 0001 | Backend framework | Fastify, Express, NestJS |
| 0002 | Frontend framework | React + Vite, Svelte, Vue |
| 0003 | Metadata database | SQLite (better-sqlite3), PostgreSQL |
| 0004 | Vector store | sqlite-vec, LanceDB, Chroma |
| 0005 | LLM runtime | Ollama, llama.cpp, node-llama-cpp |
| 0006 | Embedding model | nomic-embed-text, bge-m3, all-MiniLM |
| 0007 | OCR engine | Tesseract (tesseract.js), PaddleOCR |
| 0008 | Desktop packaging | Electron, Tauri, none (browser) |

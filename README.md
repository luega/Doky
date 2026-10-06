# Doky

Doky is a **local-first** Node.js application for managing personal health documents.
Everything runs on your machine: your files, your index, your language model. Nothing is sent to the cloud.

## Features (planned)

| Feature | What it does | Where it lives |
|---|---|---|
| Document ingestion | Import PDFs, scans, images, lab reports, DICOM, FHIR/HL7 exports | `apps/server/src/ingestion/` |
| Archive | Browse, search, tag and filter every document you own | `apps/server/src/archive/`, `apps/web/src/features/archive/` |
| Explain | A local LLM explains a document in plain language | `apps/server/src/llm/`, `apps/web/src/features/explain/` |
| Chat (RAG) | Ask questions across all your files, with cited sources | `apps/server/src/rag/`, `apps/web/src/features/chat/` |
| Body map | Interactive human body; click a part to see its documents | `apps/server/src/body-map/`, `apps/web/src/features/body-map/` |

## Repository layout

```
Doky/
├── apps/
│   ├── server/      Node.js backend (API, ingestion, LLM, RAG, storage)
│   └── web/         Frontend (archive, chat, explain, body map)
├── packages/        Code shared between apps (types, body ontology)
├── docs/            Architecture, privacy, roadmap, decisions
├── data/            Local user data (never committed)
├── models/          Local LLM and embedding models (never committed)
├── scripts/         Setup and maintenance scripts
└── tests/           Cross-app integration and end-to-end tests
```

Each folder contains a `README.md` describing what will be implemented there.

## Status

Structure and design only — no code yet. See [`docs/ROADMAP.md`](docs/ROADMAP.md).

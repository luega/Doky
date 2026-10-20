# Doky

Doky is a **local-first** application for managing personal health documents.
Everything runs on your own hardware: your files, your index, your language model. Nothing is sent to the cloud.

It runs on your desktop (the **hub**) and you use it from a browser – on the desktop itself, or from your phone and laptop
on your home network, where it can be installed as an app (PWA).

## Features (planned)

| Feature | What it does | Where it lives |
|---|---|---|
| Document ingestion | Import PDFs, scans, images, lab reports, DICOM, FHIR/HL7 exports | `apps/server/src/doky/ingestion/` |
| Archive | Browse, search, tag and filter every document you own | `apps/server/src/doky/archive/`, `apps/web/src/features/archive/` |
| Explain | A local LLM explains a document in plain language | `apps/server/src/doky/agents/`, `apps/web/src/features/explain/` |
| Chat (RAG) | Ask questions across all your files, with cited sources | `apps/server/src/doky/agents/`, `apps/server/src/doky/rag/`, `apps/web/src/features/chat/` |
| Body map | Interactive human body; click a part to see its documents | `apps/server/src/doky/body_map/`, `apps/web/src/features/body-map/` |
| Devices | Pair your phone or laptop with a QR code or short code | `apps/server/src/doky/auth/`, `apps/web/src/features/devices/` |

## Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, FastAPI, Pydantic, uv |
| Agents | LangGraph, LangChain model interfaces |
| LLM runtime | Ollama (default), llama.cpp server |
| Storage | SQLite + sqlite-vec, files on disk |
| Frontend | React + TypeScript, Vite, TanStack Router/Query, Tailwind, PWA |
| Deployment | Docker Compose + Caddy (HTTPS) on the desktop hub |

Reasons for each choice are in [`docs/decisions/`](docs/decisions/).

## Repository layout

```
Doky/
├── apps/
│   ├── server/      Python backend (API, ingestion, agents, LLM, RAG, storage)
│   └── web/         React frontend (archive, chat, explain, body map, devices)
├── packages/        Data shared between apps (API types, body ontology)
├── deploy/          Docker Compose, Caddy and Tailscale setup for the hub
├── docs/            Architecture, privacy, roadmap, decisions
├── data/            Local user data (never committed)
├── models/          Local model files (never committed)
├── scripts/         Setup and maintenance scripts
└── tests/           Cross-app integration and end-to-end tests
```

Each folder contains a `README.md` describing what is (or will be) implemented there.

## Quick start (development)

```bash
# backend – http://127.0.0.1:4321
cd apps/server && uv sync && uv run doky

# frontend – http://localhost:5173 (proxies /api to the backend)
cd apps/web && pnpm install && pnpm dev
```

An LLM runtime is optional for the skeleton; install [Ollama](https://ollama.com) to use the AI features.

## Status

Early scaffolding: a minimal API and web app. See [`docs/ROADMAP.md`](docs/ROADMAP.md).

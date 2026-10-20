# 0001 – Backend: Python + FastAPI

Status: accepted

## Context

The backend does document parsing, OCR, medical formats (DICOM, FHIR, HL7), embeddings and agent orchestration.
The strongest libraries for all of these are in Python: PyMuPDF, Docling, PaddleOCR, pydicom, fhir.resources,
sentence-transformers, LangGraph. A Node.js backend would need a second Python service for most of them anyway.

## Decision

- Python 3.12
- FastAPI for HTTP, Server-Sent Events and WebSocket
- Pydantic v2 for settings, request/response models and LLM structured output
- uv for dependency management and virtualenvs
- pytest + ruff for tests and lint
- `src/` layout: the package lives in `apps/server/src/doky/`

## Consequences

- One language for API, ingestion and AI code.
- The web app and the server use different languages; contracts are shared through OpenAPI (ADR 0010).
- FastAPI also serves the built web app, so production is a single process.

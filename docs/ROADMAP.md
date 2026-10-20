# Roadmap

## Phase 0 – Foundations
- [x] Folder structure and design documents
- [x] Stack decisions (see `docs/decisions/`)
- [x] Server skeleton (FastAPI, config, health endpoint)
- [x] Web skeleton (React + Vite, API client, PWA manifest)
- [ ] Lint, type-check and test commands wired into CI
- [ ] Local storage (SQLite, migrations, file store)

## Phase 1 – Archive
- [ ] Import PDFs and images
- [ ] Text extraction and OCR
- [ ] Archive list, search, filters, tags

## Phase 2 – Local LLM "Explain"
- [ ] Ollama integration via LangChain
- [ ] `explain` graph with plain-language summary and glossary

## Phase 3 – RAG chat
- [ ] Chunking, embeddings, sqlite-vec
- [ ] `chat_rag` graph with citations to source documents

## Phase 4 – Body map
- [ ] Body region ontology
- [ ] Automatic body-part tagging (`ingest_classify` graph)
- [ ] Interactive SVG body map

## Phase 5 – Hub & devices
- [ ] Docker Compose + Caddy HTTPS
- [ ] Device pairing (QR / short code) and device list
- [ ] Installable PWA on phone and laptop
- [ ] Tailscale guide for remote access

## Phase 6 – Hardening
- [ ] Encryption at rest, app lock
- [ ] DICOM and FHIR import

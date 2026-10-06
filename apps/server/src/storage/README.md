# storage

Persistence layer. Three stores, all on local disk under `data/`.

## 1. Metadata database (SQLite)

Main tables:

- `documents` – id, title, original filename, mime type, hash, document type, date of the exam, provider/doctor, import date
- `document_text` – extracted full text per page
- `tags` / `document_tags` – user and automatic tags
- `body_regions` / `document_body_regions` – link documents to body parts (with confidence and source: auto/manual)
- `chunks` – text chunks used by RAG
- `conversations` / `messages` – chat history
- `explanations` – cached LLM explanations per document

## 2. File store

Original files saved as `data/files/<sha256>.<ext>`; deduplicated by hash, never modified.
Thumbnails/previews in `data/previews/`.

## 3. Vector store

Embeddings of chunks for semantic search (see ADR 0004).

## Planned files

- `db` – connection and transaction helpers
- `migrations/` – versioned schema changes
- `repositories/` – one repository per entity
- `file-store` – save/read/delete original files
- `vector-store` – insert/search embeddings
- `encryption` – optional at-rest encryption

# ingestion

The import pipeline. Turns any health file into structured, searchable data.

## Pipeline stages

1. **Receive** – from upload, drag & drop, or watched folder.
2. **Deduplicate** – compute SHA-256; skip files already imported.
3. **Detect** – identify file type by content (magic bytes), not extension.
4. **Parse** – extract text and metadata using the matching parser (`parsers/`).
5. **Normalize** – clean text, detect language, extract dates, units, lab values.
6. **Classify** – document type and body regions (`classifiers/`).
7. **Store** – save original + metadata (`storage/`).
8. **Index** – hand off to `rag/indexing` for chunking and embeddings.

Each stage reports progress over WebSocket. Failed stages are retryable; the document stays in the archive with status `needs_attention`.

## Planned files

- `pipeline` – orchestrates the stages
- `queue` – background job queue (one file at a time to limit CPU/RAM)
- `watcher` – watched-folder importer
- `parsers/` – one parser per format
- `classifiers/` – document type and body-region detection

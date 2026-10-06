# archive

Domain logic for the document archive: the central place where every health document can be found.

## Features

- **List & paginate** documents, newest first.
- **Filter** by document type, date range, facility/doctor, tag, body region, status.
- **Full-text search** on extracted text (SQLite FTS5).
- **Semantic search** delegated to `rag/retrieval`.
- **Timeline** – documents grouped by year/month for a chronological view.
- **Tags & collections** – user-defined groupings (e.g. "Knee surgery 2025").
- **Lab value history** – track a value (e.g. cholesterol) across documents over time.
- **Export** – zip of selected documents + metadata JSON.

## Planned files

- `service` – queries and business rules
- `search` – full-text search
- `timeline` – chronological grouping
- `lab-values` – aggregation of lab results over time
- `export` – export bundles

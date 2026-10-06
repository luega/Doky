# Server entry point

The future `index` file will:

1. Load and validate configuration (`config/`).
2. Open the database and run migrations (`storage/`).
3. Check that the local LLM runtime is reachable (`llm/`), warning if not.
4. Register API routes (`api/`).
5. Start listening on `127.0.0.1` only.
6. Optionally start the watched-folder importer (`ingestion/`).
7. Handle graceful shutdown (close DB, stop background jobs).

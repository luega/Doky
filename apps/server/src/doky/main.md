# Server entry point

`main.py` provides `create_app()` and the `doky` console command. On startup it will:

1. Load and validate settings (`config/`).
2. Open the database and run migrations (`storage/`).
3. Check that the LLM runtime is reachable (`llm/`), warning if not.
4. Register API routes (`api/`) and the device-token middleware (`auth/`).
5. Mount the built web app (`apps/web/dist`) if present.
6. Listen on `127.0.0.1` by default, or `0.0.0.0` inside the container behind Caddy when LAN mode is on.
7. Optionally start the watched-folder importer (`ingestion/`).
8. Handle graceful shutdown (close DB, stop background jobs).

Steps 1, 4 (routes only), 5 and 6 are implemented in the scaffold.

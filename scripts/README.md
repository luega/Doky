# scripts

Developer and user helper scripts.

| Script | Purpose |
|---|---|
| `dev.sh` | Start the API (uv) and the web dev server (pnpm) together *(implemented)* |
| `setup` | Check Python/uv, Node/pnpm and Docker, install deps, create `data/`, verify LLM runtime |
| `export-openapi` | Write the server's OpenAPI schema to `packages/shared/openapi.json` and regenerate web types |
| `download-models` | Pull recommended chat + embedding models into Ollama |
| `seed-demo` | Import anonymized sample documents for development |
| `reindex` | Rebuild chunks and embeddings |
| `backup` / `restore` | Archive and restore the `data/` folder |
| `wipe` | Delete all local data (with confirmation) |

# Doky

A React chat page and a local Koa API.

```
apps/server   Koa: GET /api/health -> {"status": "ok"}
apps/web      React + Vite: chat with a local Ollama model
```

## Requirements

- Node.js with [pnpm](https://pnpm.io) (`corepack enable pnpm`)
- Docker with Compose (runs Ollama)

## Run

```bash
cp .env.example .env
pnpm install
pnpm dev
```

`pnpm dev` also starts Ollama in the background. Ctrl+C stops the web app and the API; `docker compose down` stops Ollama.

On a new machine, download the model once:

```bash
docker compose exec ollama ollama pull llama3.2
```

Open http://localhost:5173. Vite forwards `API_PREFIX` requests (default `/api`) to the API on `API_HOST:API_PORT` (default `127.0.0.1:4321`). All three are set in `.env`.

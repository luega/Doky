# Doky

A React chat page and a local Koa API.

```
apps/server   Koa: GET /api/health -> {"status": "ok"}
apps/web      React + Vite: chat with a local Ollama model
```

## Requirements

- Node.js with [pnpm](https://pnpm.io) (`corepack enable pnpm`)

## Run

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the API on `127.0.0.1:4321`.

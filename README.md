# Doky

A Python API that returns a greeting and a React page that shows it.

```
apps/server   FastAPI: GET /api/greeting -> {"message": "Buongiorno Luca"}
apps/web      React + Vite: shows the message in the center of the page
scripts/      dev.sh starts both
```

## Requirements

- [uv](https://docs.astral.sh/uv/) for Python
- Node.js with [pnpm](https://pnpm.io) (`corepack enable pnpm`)

## Run

```bash
cd apps/server && uv sync
cd ../web && pnpm install
cd ../.. && scripts/dev.sh
```

Open http://localhost:5173. Vite forwards `/api` requests to the API on `127.0.0.1:4321`.

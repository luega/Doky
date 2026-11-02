# Doky

A React page that shows a greeting and a local Koa API.

```
apps/server   Koa: GET /api/health -> {"status": "ok"}
              GET /api/greeting -> {"message": "Buongiorno Luca"}
apps/web      React + Vite: shows the message in the center of the page
scripts/      dev.sh starts both
```

## Requirements

- Node.js with [pnpm](https://pnpm.io) (`corepack enable pnpm`)

## Run

```bash
cd apps/server && pnpm install
cd ../web && pnpm install
cd ../.. && scripts/dev.sh
```

Open http://localhost:5173. Vite forwards `/api` requests to the API on `127.0.0.1:4321`.

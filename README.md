# Doky

A React chat page and a local Koa API.

```
apps/server   Koa: GET /api/health -> {"status": "ok"}
apps/web      React + Vite: chat with a local Ollama model
```

## Requirements

- Node.js with [pnpm](https://pnpm.io) (`corepack enable pnpm`)
- Docker with Compose (runs Ollama and Postgres with pgvector)

## Run

```bash
cp .env.example .env
pnpm install
pnpm dev
```

`pnpm dev` also starts Ollama and Postgres in the background and applies pending database migrations. Ctrl+C stops the web app and the API; `docker compose down` stops Ollama and Postgres.

On a new machine, download the model once:

```bash
docker compose exec ollama ollama pull llama3.2
```

Open http://localhost:5173. Vite forwards `API_PREFIX` requests (default `/api`) to the API on `API_HOST:API_PORT` (default `127.0.0.1:4321`). All three are set in `.env`.

## Database migrations

Schema changes are managed with [graphile-migrate](https://github.com/graphile/migrate), in `db/migrations/`.

```bash
pnpm db:watch    # apply db/migrations/current.sql to the database on every save
pnpm db:commit   # turn current.sql into a numbered migration, checked on the shadow database
pnpm db:migrate  # apply committed migrations that have not run yet
pnpm db:status   # show pending migrations
```

Never edit a file in `db/migrations/committed/`: write a new migration instead.

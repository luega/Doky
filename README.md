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
pnpm db:types    # regenerate the Kysely types from the database
```

Never edit a file in `db/migrations/committed/`: write a new migration instead.

> [!IMPORTANT]
> The server's database types (`apps/server/src/db/types.ts`) are generated from the database, never written by hand.
> Hooks in `.gmrc.js` regenerate them whenever the local database schema changes:
>
> - `afterCurrent`: every time `pnpm db:watch` applies `current.sql`;
> - `afterAllMigrations`: after `pnpm db:migrate`, `pnpm db:commit` and `pnpm db:reset` apply committed migrations.
>
> If you change the schema any other way (e.g. by hand in `psql`), run `pnpm db:types` yourself, or the server code compiles against an old schema.

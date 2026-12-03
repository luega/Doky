# Doky

An open source health record that runs on your own hardware: upload your health documents (PDF), and ask questions about them to an AI model that also runs locally. Nothing leaves your machine.

Why Doky exists, who it is for and where it is going: [project description](docs/project-description.md).

```
apps/server   Koa API: document upload, search, chat (Ollama), GraphQL and tRPC
apps/web      React + Vite: chat with upload and sources
docs/adr      Architecture decision records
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

On a new machine, download the models once (embeddings and chat):

```bash
docker compose exec ollama ollama pull bge-m3
docker compose exec ollama ollama pull llama3.2
```

Open http://localhost:5173. Vite forwards `API_PREFIX` requests (default `/api`) to the API on `API_HOST:API_PORT` (default `127.0.0.1:4321`). All three are set in `.env`.

## Privacy

Doky handles health data, so it is meant to run only on your own machine:

- Postgres, Ollama and the API listen on `127.0.0.1` only, and the models run locally: no document, question or answer is sent anywhere.
- There is no login yet: anyone who can reach the API can read every document. Do not expose the ports to your network or the internet.
- The passwords in `.env.example` are for local development. Change them in `.env` if the machine is shared.
- Never commit real health documents or put them in issues: use synthetic test documents.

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

## License

[MIT](LICENSE)

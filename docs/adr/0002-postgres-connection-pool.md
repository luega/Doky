# ADR 0002: One shared Postgres connection pool for server code

- **Status:** Accepted
- **Date:** 2026-11-07
- **Follows from:** [ADR 0001](0001-api-split-and-db-schemas.md)

## Context

ADR 0001 sends every app action through tRPC, and the server writes to Postgres directly, not through GraphQL.
The server therefore needs its own connections to Postgres, outside PostGraphile.

A connection is expensive to open (network, login, a dedicated Postgres process) and runs one query at a time.
A transaction belongs to the connection, not to the code that started it.
The FHIR sync must be all-or-nothing, so it needs a transaction while the dashboard keeps working.

## Decision

### 1. One `pg.Pool` for the whole server

`apps/server/src/db/kysely.ts` creates a single `pg.Pool`, private to that file.
It keeps a few connections open, lends one per query, and caps them (10 by default).
How the queries are written on top of it is decided in [ADR 0003](0003-kysely-for-server-queries.md).

It lives in `src/db/`, not in a tRPC folder, because it is not only for tRPC:

| Used by | For |
|---|---|
| tRPC procedures | App actions, such as adding a source |
| Sync code | Saving the downloaded resources; started from tRPC, but its own module |
| Koa routes | Later, the SMART on FHIR OAuth callback saving tokens in `app_private` |
| Login | Later, users and sessions |

### 2. Separate from PostGraphile's pool

PostGraphile keeps its own pool.
With login, GraphQL will run as a restricted database role, while server code will not.

### 3. Errors on idle connections are logged

When Postgres stops, the pool's idle connections break and the pool emits `"error"`.
Without a listener, Node would crash the whole API process.
With one, the error is logged and the pool opens a new connection on the next query.

### 4. A transaction keeps one connection

- A single query can take any free connection and give it back right away.
- A transaction must run all its queries on one connection, taken from the pool (`pool.connect()`) and given back at the end (`release()`).
- If a query fails, the transaction must be rolled back before the connection goes back to the pool.

## Alternatives considered

- **A new connection per request.** Rejected:
  - every request pays the cost of opening a connection;
  - a burst of requests can exceed Postgres's connection limit (100 by default);
  - a forgotten close leaks the connection until restart.
- **One connection shared by the whole server.** Rejected:
  - requests queue behind each other, so a long sync blocks the dashboard;
  - transactions mix: a query from another request lands inside the sync's transaction and is silently undone by its `ROLLBACK`;
  - if the connection breaks, the server has no database until reconnect logic is written.
- **Reuse PostGraphile's pool.** Rejected for now: the two will need different database roles once login exists. It can be revisited if that turns out not to be true.
- **Put the pool in a tRPC folder or in a procedures file.** Rejected: routes, login and sync would then depend on tRPC, or on one procedure file, without using them.

## Consequences

- A connection taken for a transaction must always be given back, and rolled back after an error. Otherwise, the pool runs out and the server hangs, or the next caller gets "current transaction is aborted" errors. [ADR 0003](0003-kysely-for-server-queries.md) leaves both to Kysely's `db.transaction()`.
- Two pools mean up to 10 connections for server code plus PostGraphile's own. That is far below Postgres's limit for one local installation.
## Tasks

Done (task list removed once completed).

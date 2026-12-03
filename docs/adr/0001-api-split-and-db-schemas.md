# ADR 0001: GraphQL for reading health data, tRPC for actions, separate Postgres schemas

- **Status:** Accepted
- **Date:** 2026-11-07

## Context

Today PostGraphile exposes every table in `public`, with full create/update/delete.
Most of what the app does is not reading data. Logging in, adding a FHIR source and syncing it need TypeScript logic: hashing a password, calling an external server, paging and upserting.
Writing that as Postgres functions or PostGraphile plugins would be harder for no gain.

## Decision

### 1. One tool per job

| Tool | Used for |
|---|---|
| GraphQL (PostGraphile), **read-only** | Reading health data in the dashboard |
| tRPC | Every app action: users, login, organizations, members, access grants, sources, sync |
| Plain Koa routes | Only URLs fixed by others: `/api/health`, later the SMART on FHIR OAuth callback |

### 2. Tables grouped by who may see them

| Schema | Contains | Reached by |
|---|---|---|
| `app_public` | `members`, `sources`, `fhir_resources` | GraphQL and tRPC |
| `app_hidden` | `users`, `organizations`, `member_access_grants` | tRPC only |
| `app_private` | `user_credentials`, later source tokens | Server code only (login, sync) |
| `public` | Extensions (`vector`) | Used by every schema, exposed by none |

PostGraphile is configured with `schemas: ["app_public"]`.
Foreign keys across schemas work as usual.
In GraphQL, a relation shows only when both tables are in `app_public`.

### 3. Comments

`COMMENT ON` stores a table or column description in the database, and GraphQL shows it as documentation.
Plain SQL `--` comments are for the "why" that the code alone does not tell.

## Alternatives considered

- **GraphQL for everything.** Rejected: actions would need SQL functions or plugins instead of plain TypeScript.
- **Logic in Koa, writes through GraphQL mutations.** Rejected for four reasons:
  - It adds a hop for no gain: the server can already reach Postgres directly.
  - The mutations would stay open to the browser, which could skip the Koa logic.
  - Auto-generated mutations cannot write `app_private` (password hashes) and cannot upsert in bulk, which sync needs.
  - Keeping a sync all-or-nothing is one SQL transaction, but awkward across GraphQL calls.
- **Both REST and tRPC for actions.** Rejected: two ways to do the same thing. tRPC already runs over HTTP and shares types with the web app.
- **Hide tables from GraphQL with smart comments (`@behavior`).** Rejected: a new table is exposed until someone remembers to hide it. With schemas, a new table is hidden until it is created in `app_public` on purpose.
- **Use `public` as the exposed schema.** Rejected: an object created without a schema name lands in `public`, so forgetting the prefix once would expose it.
- **Install `vector` in `app_public`.** Rejected for three reasons. Hidden and private tables may need the type too. Its functions do not belong in the API schema. Dropping `app_public` during development would drop the extension and every `vector` column with it.

## Consequences

- There are two entry points to the data, tRPC and GraphQL. Access rules ("who sees whose data") must therefore live in the database (row level security), so both entry points obey them.
- Hiding a table from GraphQL is not security. Real protection comes from database roles and grants, added together with login.
- There are two sources of frontend types: tRPC for actions, GraphQL Code Generator for queries.

## Tasks

Done: the schema split, the read-only GraphQL and the first tRPC procedure end to end (task list removed once completed).

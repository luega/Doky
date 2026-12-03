# ADR 0004: Export the GraphQL schema as an SDL file from PostGraphile in development

- **Status:** Accepted
- **Date:** 2026-11-16
- **Follows from:** [ADR 0001](0001-api-split-and-db-schemas.md)

## Context

The web app reads health data through GraphQL (ADR 0001), and its queries need types.
With tRPC the web app imports a TypeScript type from the server (`@doky/server/trpc`).
With GraphQL this is not possible: the contract between server and client is the **GraphQL schema**, which is language independent.
So the web app needs the schema first, and then a tool that turns it into TypeScript types (see [ADR 0005](0005-gql-tada-for-graphql-types.md)).

PostGraphile builds the schema by introspecting Postgres. It is fully generated from:

1. the structure of `app_public` (the migrations): tables become types, columns become fields, foreign keys become relations, enums become enums;
2. comments and smart tags in the database (`COMMENT ON`, `@behavior`);
3. the configuration in `apps/server/src/graphql/graphql.ts` (`schemas: ["app_public"]`, `defaultBehavior: "-insert -update -delete"`);
4. the preset and its plugins (`PostGraphileAmberPreset`: connections, pagination, `condition`, `orderBy`, the `Node` interface).

## Decision

### 1. PostGraphile writes `schema.graphql` in development

In `apps/server/src/graphql/graphql.ts`:

```ts
schema: {
  defaultBehavior: "-insert -update -delete",
  exportSchemaSDLPath: env.isDevelopment
    ? path.resolve(import.meta.dirname, "schema.graphql")
    : undefined,
  sortExport: true,
},
```

- `exportSchemaSDLPath` is a PostGraphile schema option (`SchemaOptions` in `graphile-build`). After each schema build it writes the schema in SDL format, only if the content changed (`writeFileIfDiffers`).
- Development only (`NODE_ENV=development`): in production the server must not write files.
- `sortExport: true` sorts types and fields alphabetically, so diffs show only real changes.

### 2. The file lives next to the server code and is committed

- Path: `apps/server/src/graphql/schema.graphql`, next to `graphql.ts`. The server owns the schema, as it owns the tRPC types.
- It is committed, so the web typecheck works with the server and the database stopped, and pull requests show how a migration changes the API.
- It is never edited by hand. To change the schema, change one of its four sources, usually a migration or a smart tag.

### 3. No watch mode for now

- The file is rewritten only when the server starts. After a migration, restart the server.
- Tables will not change often in this phase, so watch mode is not worth its setup now. It is planned in the deferred technical work list ("PostGraphile watch mode").

## Alternatives considered

- **Introspection JSON** (`exportSchemaIntrospectionResultPath`). Same mechanism, JSON format. Rejected: unreadable, and its diffs are useless in review.
- **Live introspection from the URL** (`schema: "http://localhost:4321/api/graphql"` in the tools). Always fresh, but not reproducible: the result of the typecheck depends on whether the server is running and on the state of the local database, not on the commit. A branch switch without a database reset gives types from the other branch, and CI would need Postgres, migrations and a running server before typechecking.
- **A dedicated script** (`pgl.getSchema()` + `printSchema`). Explicit, not tied to server startup, but it still needs the database and is one more script to maintain. The built-in option does the same with one line.
- **PostGraphile watch mode now** (`grafserv: { watch: env.isDevelopment }`). Rebuilds the schema and rewrites the file after each DDL, without a restart. Deferred, not rejected: see the deferred technical work list. It needs event triggers installed by a superuser, which also ties it to the database roles work.

## Consequences

- After a migration that changes `app_public`, restart the server, then commit the new `schema.graphql` with the migration.
- A forgotten restart leaves an old schema: the web compiles against it until someone restarts the server. The diff in the next pull request makes it visible.
- `schema.graphql` is not imported by any code, so `tsx watch` does not watch it and rewriting it does not cause a restart loop.
- The same sources and the same PostGraphile version always produce the same file.

## Tasks

Block 6 in the MVP plan.

# ADR 0012: Server code structure: feature folders with file suffixes

- **Status:** Accepted
- **Date:** 2026-11-18
- **Updated:** 2026-11-22 (repository functions: one query each, names, absence); 2026-12-01 (repository parameter named `db`); 2026-12-03 (JSON bodies on Koa routes)
- **Follows from:** block 3 of the MVP plan; [ADR 0010](0010-trpc-for-json-koa-for-raw-http.md) (tRPC and Koa routes)

## Context

Until block 3 the server was organized by technology: `trpc/routers/` for procedures, `routes/` for Koa routes, `auth/` and `db/`. Block 3 added the first real feature, the PDF upload, and its code was spread over three places:

- `trpc/routers/documents.ts`: the tRPC procedure;
- `routes/binaries.ts`: the download route, with its query inline;
- `documents/upload-document.ts`: one file with the validation, the PDF parsing, the duplicate check, the source creation, the inserts and the `TRPCError`s.

The next blocks add ingestion, chunks, embeddings, the chat and later login, the FHIR facade and the sync. We need a rule for where each new file goes before they arrive.

The usual options:

- **By layer:** `routers/`, `services/`, `repositories/`, `types/`, `utils/` at the top. Familiar, but one feature is spread across every folder, and the folders fill with unrelated files.
- **By feature:** one folder per feature, holding everything it needs. A change usually touches one folder; deleting a feature means deleting a folder.
- **By feature, with layer subfolders** (`documents/services/`, `documents/repositories/`, ...): the layers stay visible, but most folders would hold one file.

## Decision

### Feature folders

`apps/server/src/` has one folder per feature. Today:

```
src/
  auth/current-member.ts
  documents/
    documents.router.trpc.ts      tRPC procedures (documents.upload)
    documents.service.ts          the feature's use cases (uploadDocument)
    documents.errors.ts           DocumentError
  fhir/
    fhir.router.koa.ts            /fhir prefix, mounts each resource's router
    fhir.repository.ts            createResource: any resource into fhir_resources
    binary/
      binary.router.koa.ts        GET /fhir/Binary/:id
      binary.repository.ts        app_hidden.binaries queries
    document-reference/
      document-reference.repository.ts   findDocumentReferenceByHash
  health/
    health.router.trpc.ts         health.check
    health.router.koa.ts          GET /health
  sources/sources.repository.ts   findSingletonSourceByKind, createSingletonSource
  lib/pdf.ts                      PDF signature and text extraction (wraps unpdf)
  db/  graphql/                   infrastructure
  trpc/
    init.ts  context.ts  adapter.ts
    router.ts                     composition: one line per feature's tRPC router
  router.ts                       composition: one line per feature's Koa router
  main.ts  env.ts  bootstrap.ts
```

### `fhir/`: the FHIR data of Doky

`fhir/` holds every operation on FHIR data, and the standard FHIR REST API (`${API_PREFIX}/fhir/...`) built on it:

- **Storage:** reading and writing FHIR resources (`fhir_resources`, `binaries`) goes through `fhir/`. `createResource` is the FHIR create for any resource type: like a FHIR server, it assigns a new id (a uuid, used as row `id`, `fhir_id` and the resource's `id`) and ignores one in the input. The upload, the agent and a future `POST /fhir/...` use it, so the rules for storing a resource (ids, later `meta.versionId`, `lastUpdated`, validation) live in one place. Resources from another server (the sync) keep their own id in `fhir_id`, which is not a uuid and is unique only per source, and a new sync updates the row: that is an upsert on `(source_id, resource_type, fhir_id)`, a separate function written with the sync, not `createResource`.
- **API:** the FHIR REST endpoints, with any verb (read, create, update, delete, search), organized by resource. Their URLs, formats and errors are fixed by the standard. Today only `GET /fhir/Binary/:id`, because `attachment.url = "Binary/<id>"` is stored in the data and must resolve against the FHIR base.
- **Doky's rules stay in the features, the queries on resources in `fhir/`.** `documents/` checks the PDF and the text, rejects duplicates, builds the `DocumentReference` and calls `createResource` and `createBinary`. Finding a duplicate is a query on `DocumentReference` (`findDocumentReferenceByHash` in `fhir/document-reference/`); rejecting it is the rule, in the service. A future `POST /fhir/DocumentReference` would translate the FHIR request and call the same `uploadDocument`.
- **Endpoints are added when an external client needs them**, with login and authorization (SMART on FHIR). Our web app keeps using GraphQL to read and tRPC for its actions.
- `sources` is not FHIR: it records where data comes from and holds Doky's configuration. The facade can expose it as `meta.source` or `Provenance`.

### File suffixes instead of subfolders

The role of a file is in its name:

| Suffix | Contains | Exports |
|---|---|---|
| `.router.trpc.ts` | tRPC procedures: input parsing, calling the service, translating errors into `TRPCError` | `xTrpcRouter` |
| `.router.koa.ts` | Koa routes: raw HTTP | `xKoaRouter` |
| `.service.ts` | the feature's use cases: the steps, the rules and the decisions, no HTTP | one function per use case |
| `.repository.ts` | Kysely queries on one table (or one resource type), one query per function | functions taking `db` |
| `.errors.ts` | the feature's error class with a `code` | a class |
| `.types.ts` | types shared by several files of the feature | types |

Routers carry the transport in a second suffix, and in the name of the exported router (`healthTrpcRouter`, `healthKoaRouter`): a feature can have both, and the name says which API each one belongs to.

One service per feature: the use cases of a feature are functions in the same file (`uploadDocument`, later `deleteDocument`). It is split by use case only when it grows too large.

Files are prefixed with the name of their folder: `documents/documents.service.ts`, `fhir/binary/binary.repository.ts`. The FHIR subfolders take the resource name in kebab case (`binary`, later `document-reference`), even when the table is plural (`binaries`).

A file with another role has a plain name (`current-member.ts`). A suffix is added when the file is needed, not in advance: no empty or one-line files for symmetry.

### `lib/` and subfolders

- **`src/lib/`** holds only code that **does not know the domain**: wrappers of external libraries and pure helpers, usable by several features. Test: a file that imports from `db/` or from a feature does not belong in `lib/`. First file: `lib/pdf.ts`, which wraps `unpdf` and will be reused by the ingestion (block 4).
- Code without a suffix that knows the domain stays in its feature (`auth/current-member.ts`).
- **The root of a feature holds what is common to it, subfolders hold specific areas.** In `fhir/`: `fhir.router.koa.ts` and `fhir.repository.ts` at the root, one subfolder per FHIR resource with code of its own (a route, a query, a table).
- **Subfolders** split a feature by area. `fhir/` has one per FHIR resource with code of its own (`binary/`, `document-reference/`, later `patient/`) and `fhir.router.koa.ts`, which sets the `/fhir` prefix once and mounts the resource routers. Code shared by those areas would go in `fhir/shared/` (Accept negotiation, `OperationOutcome`).

Rules between the roles:

- A **service** does not know about HTTP: it throws its feature's error (`DocumentError`), not `TRPCError`. The router translates it (`already_uploaded` → `CONFLICT`, the rest → `BAD_REQUEST`). The same service can then be called from a Koa route, a script or the agent.
- **A router may call a repository directly** when there is no rule between the input and the query: `binary.router.koa.ts` calls `findBinaryById`, and `health` runs `select 1`. A service is added with the first decision (access rules between members through `securityContext` and grants, several steps, an access log): then `binary.service.ts` gets a `readBinary(db, member, id)` that the route and the agent call. No pass-through service in advance.
- A **repository** holds the queries of its table, in the feature that owns the table. Other features import it: the upload calls `findSingletonSourceByKind` and `createSingletonSource` from `sources/`, and `createResource` and `createBinary` from `fhir/`. In `fhir/`, operations valid for every resource in `fhir_resources` (create, later find by id, update, delete) are in `fhir.repository.ts`: there is no `createPatient`, `createResource` takes any `FhirResource`. A resource gets its own `<resource>/<resource>.repository.ts` only for queries of its own (e.g. `findPatientByIdentifier`) or a table of its own: `binary/` has one because `Binary` is stored in `binaries` (ADR 0011); otherwise it would use `createResource` too. Functions take `db: Kysely<DB>`, never named `trx`: a transaction is a `Kysely<DB>` too, so the caller passes `db` or its transaction and decides whether the query is part of one. The name `trx` is kept only where a transaction starts (`db.transaction().execute(async (trx) => ...)`), so the calls that belong to it are visible.
- **One query per repository function, no decisions.** A function that needs an `if` or a second query belongs in the service. A query can still be specific (a `jsonb` path, an `ON CONFLICT`): what makes it repository code is that it is one statement. Example: "find the upload source, create it if missing, read it again if a concurrent upload created it first" is `getOrCreateDocumentUploadSource` in `documents.service.ts`, built on `findSingletonSourceByKind` and `createSingletonSource`. The rule that all uploads share one source is Doky's, so it is visible in the use case.
- **Names follow the action:** `find…`, `get…`, `create…`, `update…`, `delete…` (the scheme of Prisma). Not `read`, rarely used as a function name, and not the SQL verbs `select`/`insert`, which name the statement instead of the action. A name that only works for some rows says so: `findSingletonSourceByKind`, not `findSource`.
- **`find…` and `create…` return the row or the resource, not one of its fields:** `findSingletonSourceByKind` returns the `Source`, `findDocumentReferenceByHash` the `DocumentReference`. The caller picks what it needs (`source.id`), and the next caller does not need a second function for another field. A `create…` returns what the database stored, with `RETURNING` in the same statement, not the object it was given: `createResource` is generic (`<T extends FhirResource>`), so the upload gets back a `DocumentReference` and returns it to the client, already with any field storage adds (later `meta.versionId`, `lastUpdated`). A single value is returned only when the query exists to compute it (a count, an existence check). Large columns the caller already has are left out of `RETURNING`: `createBinary` returns the row without `data`, so the bytes (up to 20 MB) are not sent back.
- **Absence:**
  - `find…` returns `undefined` when nothing is found: it is a normal case (first upload, no duplicate), not an error;
  - `get…` throws an `Error` with a message: there, absence is a bug;
  - `create…` with `ON CONFLICT DO NOTHING` returns `undefined` when the row already exists;
  - `null` only for values that come from outside as `null`: a `NULL` column, GraphQL. A `find…` that returns a nullable column keeps the two apart: `undefined` for no row, `null` for a row with `NULL`; with `null` for both, a check like the duplicate one would read an existing row as missing. Resources are returned whole and typed (`DocumentReference`): a missing FHIR element is `undefined`, never `null`.
  - The return type is written in the signature (`Promise<string | undefined>`), not inferred.
- A query used in one place only may stay inside its service while the feature is small. It moves to the repository when it is reused or needs care (row level security, `jsonb` paths).

### Routers in the feature folders

Both kinds of routers live in their feature (`documents.router.trpc.ts`, `binary.router.koa.ts`). Two **composition files** list them, one line each:

- `trpc/router.ts`: `trpc.router({ documents: documentsTrpcRouter, health: healthTrpcRouter })`, which also gives `TrpcRouter` to the web app;
- `src/router.ts`: `koaApiRouter.use(...)` for every feature's Koa router. The server is a Koa app, so the files at the root of `src/` are Koa by default and need no `.koa` suffix or folder.

These two files are the map of the API.

### Protected by default

Every procedure and route will need a session, except a few marked public. The rule is set now, while there is no login:

- `trpc/init.ts` exports `publicProcedure` and `procedure`. Today both are `trpc.procedure`. With login, `procedure` becomes `publicProcedure.use(requireSession)`, and every feature router that uses `procedure` is protected without being touched.
- Feature routers use `procedure`; only `health` uses `publicProcedure`.
- Koa: `src/router.ts` will register the public routes (`health`) first, then `koaApiRouter.use(requireSession)`, then the protected ones. Again, one place. `requireSession` belongs to `auth/`.

Forgetting the check then means writing `publicProcedure` on purpose, not forgetting a middleware.

### Update 2026-12-03: JSON bodies on Koa routes

The chat (`POST /api/chat`, block 5) is the first Koa route with a JSON body. Koa does not parse bodies: the request is a stream on `ctx.req`.

- `src/router.ts` mounts `bodyParser({ enableTypes: ["json"] })` from `@koa/bodyparser` on `koaApiRouter`, before the feature routers. Every Koa route under `API_PREFIX` finds its JSON body in `ctx.request.body`.
- Only on `koaApiRouter`, never with `app.use` in `main.ts`: PostGraphile and the tRPC adapter come first and read the body themselves; a parser before them would consume the stream.
- Only JSON: form and text bodies are not used. A body with another `Content-Type` is not parsed: `ctx.request.body` is `{}`.
- The parser answers for the routes: invalid JSON (or a JSON value that is not an object or array) → 400; body over 1 MB (the default `jsonLimit`) → 413. Routes check the shape of `ctx.request.body` themselves (its type is `unknown`), e.g. the chat with `safeValidateUIMessages`.
- `GET` routes (`health`, `Binary`) are not affected.

## Alternatives considered

- **Layer folders at the top** (`services/`, `repositories/`, ...). Rejected: a feature is scattered over five folders, and a change jumps between them.
- **Layer subfolders inside each feature** (`documents/services/upload-document.ts`). Rejected: most of these folders would hold one file. Suffixes give the same information in the file name, and the editor's file search finds `*.repository.ts` across features.
- **Routers stay in `trpc/routers/` and `routes/`** (all endpoints next to each other). The appeal: one folder shows the whole API. Rejected: a feature is complete only with its entry points, and the composition files already give the overview in a few lines. With login, the protection rule lives in `init.ts` and the composition files, so it does not need the routers to be in one folder.
- **`Binary` in `documents/`** until the FHIR facade exists. Defensible, since `fhir/` has two files today. Rejected because the URL `/api/fhir/Binary/:id` is public and stored in the data (`attachment.url`), so the feature already exists.
- **Transport as the only suffix** (`documents.trpc.ts`, `binary.koa.ts`). Shorter, since a tRPC file in a feature is always a router. Rejected in favour of `.router.trpc.ts` and `.router.koa.ts`, which name both the role and the transport.
- **`.routes.ts` for Koa next to `.router.ts` for tRPC.** Rejected: the two differ by one letter and do not say the transport.
- **The same router name in both transports** (`healthRouter`). It works, and TypeScript rejects a tRPC router passed to `koaApiRouter.use`, but search and auto-import show two `healthRouter`.
- **`shared/` instead of `lib/`.** Rejected: `shared/` would suggest domain code shared between features; the name is kept for that use inside a feature (`fhir/shared/`).
- **No subfolders in `fhir/` until a second resource.** Rejected: the split by resource is known in advance, and `fhir.router.koa.ts` already gives the `/fhir` prefix one place.
- **One service file per use case** (`upload-document.service.ts`). Rejected for now: the use cases of a feature are small, and one `documents.service.ts` follows the `feature.role.ts` pattern of the other files.
- **A `routes/` or `koa/` folder for the Koa composition file.** Rejected: a folder holding one file. The whole server is Koa, and `requireSession` goes in `auth/`.
- **`src/fhir/` and `src/doky/` at the top.** Rejected: `doky/` would hold almost everything, a level that says nothing. `fhir/` already marks what is standard.
- **One repository per FHIR resource type** (`createPatient`, `createObservation`). Rejected: one table holds every type, and `createResource` is typed with `FhirResource`. Per-resource repositories only for queries of their own or a table of their own.
- **`fhir/resources/` for the generic repository.** Rejected: next to `binary/` it suggests that `Binary` is not a resource; the split exists only in the tables.
- **One `fhir.repository.ts` for `binaries` too.** Possible, since the table is a storage detail. Rejected in favour of keeping `Binary`'s storage in its own folder, next to its route.
- **The duplicate query in `documents.repository.ts`**, returning only the title. The first version, since deduplication is Doky's rule. Rejected: the rule is the rejection, in the service; the query reads `fhir_resources`, which belongs to `fhir/`, and the sync and the agent will need it too. Its old `#>> '{content,0,attachment,hash}'` only looked at the first attachment; `@>` matches any.
- **Inserting the `DocumentReference` from `documents.repository.ts`.** The first version. Rejected: the sync and the agent would rewrite the same insert.
- **`Single` or `Unique` instead of `Singleton`** for the sources with at most one per member. `Single` also reads as "one source" as opposed to "all"; `Unique` leaves open unique in what (the database? the member?). `Singleton` says that a second one cannot exist, and the index uses the same word (`sources_member_id_singleton_kind_key`, renamed in migration `000001`).
- **Returning only the id** (`findSingletonSourceByKind` → `string`), since the upload needs nothing else. Rejected: the other `find…` return objects, the name would need an `Id` suffix to be honest, and the agent or a sources page will want `name` and the configuration.
- **`getOrCreateSingleSource` in `sources.repository.ts`.** The first version. It keeps the race handling next to the `ON CONFLICT` it depends on, and the agent could reuse it. Rejected: it combines three queries and a decision; the service now knows the race, and the agent's service will repeat three lines.
- **A plain insert and `try/catch` of the unique violation in the service.** Rejected: in Postgres a failed statement aborts the whole transaction, so the read in the `catch` would fail too (unless a savepoint). `ON CONFLICT DO NOTHING` avoids the error.
- **Only basic CRUD in repositories** (a generic `create/read/update/delete` per table). Rejected: specific queries (`jsonb` paths, joins, `ON CONFLICT`) would become "read everything and filter in JavaScript", or SQL in the services.
- **No repositories, Kysely in the services.** Kysely is already a typed layer, so it is viable for a small app. Rejected: SQL mixed with the steps of the use case, and long services.
- **`null` for "not found"** (as Prisma's `findUnique`). It reads as "looked up, does not exist". Rejected: it merges "no row" with "row with a `NULL` column"; Kysely, `Array.find` and `?.` give `undefined`, so every function would convert; FHIR JSON forbids `null` values, while `JSON.stringify` drops `undefined`; default parameters only apply to `undefined`.
- **Errors for "not found" in `find…`.** Rejected: absence is the normal path, so the service would need `try/catch` for it, and a `catch` can swallow real errors such as a lost connection.
- **Naming the repository parameter `trx`** when the function is used inside a transaction (`createResource`, `createBinary`). Rejected: the type is `Kysely<DB>` and nothing requires a transaction, so the name would promise something the function does not need, and the same function may be called outside one (e.g. by the agent).
- **Reading the body inside each route** (`json(ctx.req)` from `node:stream/consumers`, as the first version of the chat route did). No dependency. Rejected: every route repeats the read, the `catch` for invalid JSON and the size limit, which the first version did not have.
- **`@koa/bodyparser` on the whole app** (`app.use` in `main.ts`). Rejected: it would read the body before PostGraphile and tRPC, which parse it themselves.
- **`TRPCError` in the service.** Simpler, one less file. Rejected: it ties the use case to tRPC, and the chat agent (block 5) and the sync will call services outside tRPC.

## Consequences

- A new feature is a new folder plus one line in each composition file it needs.
- Files are found by name: `documents.router.trpc.ts` instead of five files called `documents.ts` in different folders.
- Features import each other's repositories, so a dependency between features is a visible import (`documents` → `sources`, `fhir`). Cycles must be avoided; if two features need each other, the shared part becomes its own feature.
- Services can be tested without HTTP, and their errors are plain classes.
- `src/router.ts` is the Koa counterpart of `trpc/router.ts`.
- Koa routes under `API_PREFIX` get JSON bodies parsed and limited in one place. Errors from the parser (400, 413) have the parser's plain-text format, not `{ error }`: the unified error handler after the MVP will make them uniform.
- A repository function is one statement; reading a service shows every decision of the use case.
- Every write of FHIR data goes through `fhir/`, so storage rules (versioning, validation, row level security) are added once.
- When login arrives, the `procedure`/`publicProcedure` split and the order in `src/router.ts` are the only places to change for protection (the deferred technical work list).

## Tasks

- Block 3: code moved to this structure (done in this ADR's change).
- Login: `requireSession` (in `auth/`) in `procedure` and in `src/router.ts`.

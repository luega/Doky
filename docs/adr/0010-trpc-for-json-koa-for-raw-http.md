# ADR 0010: tRPC for JSON calls and uploads, Koa routes for raw HTTP

- **Status:** Accepted
- **Date:** 2026-11-17
- **Follows from:** the MVP plan, blocks 3 and 5; [ADR 0001](0001-api-split-and-db-schemas.md) (API split)

## Context

Block 3 of the MVP adds the upload of a PDF and the download of the original file; block 5 adds the chat:

| Operation | Request | Response |
|---|---|---|
| Upload a PDF | the file and a few fields | JSON: the new document (id, title) |
| Download the original | `GET` with the document id | the PDF bytes, `application/pdf` |
| Chat (block 5) | JSON messages | the AI SDK UI message stream, read by `useChat` |

Koa is the HTTP server of the whole API. Three things are mounted on it (`apps/server/src/main.ts`):

- PostGraphile, for GraphQL reads;
- tRPC (`trpc-koa-adapter` at `${API_PREFIX}/trpc`): typed procedures, `ctx.member`, called from the web app through the `trpc` options proxy and TanStack Query ([ADR 0007](0007-trpc-options-proxy-singleton.md));
- plain Koa routes (`@koa/router` at `${API_PREFIX}`, today only `GET /health`).

[ADR 0001](0001-api-split-and-db-schemas.md) says "tRPC for every app action". The question is where that rule stops: which endpoints must be plain Koa routes instead of tRPC procedures.

What tRPC can and cannot do here:

- A procedure always answers with `Content-Type: application/json` and tRPC's envelope (`{"result":{"data":...}}`). Its streams are tRPC's own format too.
- Since v11, procedures accept **non-JSON inputs**: `FormData`, `File`, `Blob`. Outputs stay JSON.
- A procedure is called by the tRPC client, at a URL such as `/api/trpc/documents.upload`, with the input encoded the way tRPC expects.

## Decision

### The rule

- **tRPC procedure:** our web app calls our server and the response is JSON. This includes requests that carry a file.
- **Koa route:** the response is not tRPC's JSON (a file, a redirect, a stream in another library's protocol), or the caller is not our tRPC client (the browser following a link, Docker, an OAuth server, a webhook), so the URL and the format are decided by someone else.
- **GraphQL:** reading health data, as in [ADR 0001](0001-api-split-and-db-schemas.md).

### Applied to the MVP

- **Upload: tRPC mutation** `documents.upload`, input `z.instanceof(FormData)` with the file and its fields.
  - Server: `maxBodySize` on the tRPC adapter (`apps/server/src/trpc/adapter.ts`) rejects bodies that are too big with `PAYLOAD_TOO_LARGE` (413). The limit applies to every procedure; JSON calls are far below it.
  - Web: the `trpcClient` gets a `splitLink`: inputs that are not JSON (`isNonJsonSerializable`) go through `httpLink`, everything else through `httpBatchLink`, which cannot send `FormData`.
  - The web app uses `useMutation(trpc.documents.upload.mutationOptions())` and shows `isPending` while the server extracts the text and computes the embeddings.
- **Download: Koa route** `GET ${API_PREFIX}/fhir/Binary/:id` ([ADR 0011](0011-original-files-as-fhir-binary-in-postgres.md)). The browser follows this URL from `<a href>` or `<iframe>` and expects the PDF bytes, which a procedure cannot return. The FHIR `DocumentReference` points to it (`content[0].attachment.url = "Binary/<id>"`), so it must be a plain HTTP URL that any FHIR client can follow. The route checks the member with `getCurrentMember(db)`, the same function behind `ctx.member`.
- **Chat: Koa route** `POST ${API_PREFIX}/chat` (block 5, [ADR 0009](0009-ai-sdk-for-the-chat-agent.md)). `useChat` reads the AI SDK UI message stream with `DefaultChatTransport`, and the server pipes that stream into the response. tRPC can stream, but in its own format: we would write a custom `ChatTransport` to translate it back, and handle stop, errors mid-stream and resume ourselves, for no gain (the message types already come from the shared `ai` package).
- **Health: Koa route** `GET ${API_PREFIX}/health`, unchanged: it is called by `curl` and Docker, not by our client.

### Later, by the same rule

- SMART on FHIR / OAuth callback (`GET /api/auth/callback?code=...`, answers with a `302` redirect): Koa.
- Webhooks from external services: Koa.
- File exports (e.g. a Patient Summary to download): Koa.
- Serving the built web app, if Doky becomes a single process: Koa.

## Verified

A test script (outside the repo) ran a Koa app with `trpc-koa-adapter` 1.4.0 and `@trpc/server`/`@trpc/client` 11.28.3, with the same setup as ours:

- a `FormData` with a `File` (`application/pdf`) and a text field reached a mutation with `z.instanceof(FormData)`: name, type, size and SHA-256 identical to the original at 0.1, 5 and 20 MB;
- the context worked (`ctx` values available in the procedure);
- a missing file → `TRPCError` `BAD_REQUEST` received by the client;
- with `maxBodySize: 10 MB`, 0.1 and 5 MB passed and 20 MB was rejected with `PAYLOAD_TOO_LARGE`;
- `httpBatchLink` kept working for JSON calls next to the `splitLink`.

## Alternatives considered

- **Upload as a Koa route with `@koa/multer`.** The first version of this ADR. Its reasons do not hold for Doky:
  - *Upload progress* needs `XMLHttpRequest`, because `fetch` (and so the tRPC client) does not report it. Not needed: PDFs of a few MB on `localhost` are sent in milliseconds; the slow part is text extraction and embeddings on the server, which a progress bar cannot show. `isPending` is enough. TanStack Query has no progress either: it wraps a promise, and progress belongs to the transport.
  - *Memory*: tRPC reads the whole body with `Request.formData()`, while multer can write to disk while the file arrives. Not relevant: the files are small, and `unpdf` and the hash need the whole file in memory anyway.
  - *Early size limit*: `maxBodySize` gives it with tRPC too.
  - What it would cost: no end-to-end types, our own error handling and our own `fetch` in the web app.
- **File as base64 in a JSON mutation.** Rejected: a third bigger and encoded and decoded on both sides, when `FormData` works.
- **Two steps: a Koa route stores the file, a tRPC mutation creates the `DocumentReference`.** The "upload, then metadata" pattern, like presigned URLs to S3. Rejected: it creates an intermediate state (files with no `DocumentReference`) that needs cleanup, and the user fills in nothing after the upload. Worth reconsidering if files move to object storage.
- **Download through tRPC.** Not possible without bypassing tRPC: the response would be JSON (the PDF as base64), and the procedure URL is not a link the browser can open.
- **Chat through tRPC streaming.** Possible with a custom `ChatTransport`; rejected for the reasons above.

## Consequences

- One rule to place each endpoint, based on who calls it and what the response is.
- The upload has end-to-end types, `ctx.member` and the same error format (`TRPCError`) as the rest of the app.
- Documents are split across two APIs: upload in tRPC (`documents/documents.router.trpc.ts`), download in Koa (`GET ${API_PREFIX}/fhir/Binary/:id`). The `Binary/<id>` URL follows the FHIR convention, so the `DocumentReference` and the route agree by construction.
- The web `trpcClient` has a `splitLink`; uploads are sent one by one (no batching), which is what we want for files.
- The whole upload body is in server memory while it is processed, in several copies: measured on a separate server process, about 3× the file size once the body is parsed (raw body and the `File` in the `FormData`) and about 5× after `file.arrayBuffer()` (25 MB for a 5 MB file, 100 MB for 20 MB). The copies are temporary and freed by the garbage collector after the request. Fine for the MVP, where PDFs are usually below a few MB; if large files ever arrive, move the upload to a Koa route that streams to disk.
- With login, both paths need the session: `createContext` for tRPC, a Koa middleware for the routes, both calling `getCurrentMember`.
- After an upload the web app refreshes the document list with `queryClient.invalidateQueries` on the GraphQL query: one cache for all the protocols ([ADR 0006](0006-graphql-request-and-tanstack-query.md)).

## Tasks

- Block 3 of the MVP plan: `documents.upload` in tRPC with `maxBodySize`; `GET /fhir/Binary/:id` in Koa; `splitLink` in the web `trpcClient`.
- Block 5: the chat route on Koa.
- Block 6: upload form with `useMutation` and `isPending`.

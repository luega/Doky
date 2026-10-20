# services

Communication with the server.

- `api.ts` – typed `fetch` wrapper; adds the device token when the app is not running on the hub
- `api-types.ts` – generated from the server's OpenAPI schema with `openapi-typescript` (do not edit)
- `stream.ts` – Server-Sent Events reader for explain/chat token streams
- `events.ts` – WebSocket client for ingestion progress
- Server state is cached with TanStack Query

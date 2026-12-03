# ADR 0006: graphql-request and TanStack Query for GraphQL calls in the web app

- **Status:** Accepted
- **Date:** 2026-11-16
- **Follows from:** [ADR 0001](0001-api-split-and-db-schemas.md), [ADR 0005](0005-gql-tada-for-graphql-types.md)

## Context

The web app has typed queries (ADR 0005) and needs something to run them: send them to `/api/graphql`, keep results in a cache, expose loading and error states to React.

- GraphQL only reads. Every write goes through tRPC or Koa routes (ADR 0001); the first one in the MVP is the PDF upload.
- So after a write, the GraphQL data shown on screen must be reloaded, for example the document list after an upload.
- TanStack Query is planned for tRPC too (`@trpc/tanstack-react-query`).
- The MVP plan had chosen urql.

## Decision

### 1. Two layers: TanStack Query decides when, graphql-request makes the call

```
component → useQuery (TanStack Query: cache, loading, errors, invalidation)
                └→ queryFn: graphqlClient.request(Query)   (graphql-request: HTTP)
                                   └→ POST /api/graphql
```

- `src/lib/graphql/graphql-client.ts` exports `graphqlClient`, a `GraphQLClient` from `graphql-request`. graphql-request builds the `POST` with `{ query, variables }`, takes the result and variable types from the gql.tada document, and throws a `ClientError` when the response has `errors` (GraphQL errors may come with HTTP 200, so checking the status is not enough).
- graphql-request needs an absolute URL (it calls `new URL(url)`), so the URL is built with `new URL(`${API_PREFIX}/graphql`, window.location.origin)`.
- `src/lib/query-client.ts` exports one `queryClient`, the shared cache for every server call, GraphQL and tRPC. It is exported from a module, not created inside a component, so code outside React can invalidate it too.
- `main.tsx` wraps `App` in `<QueryClientProvider client={queryClient}>`.

### 2. Queries use `useQuery` with explicit keys, writes invalidate them

```tsx
const documents = useQuery({
  queryKey: ["documents"],
  queryFn: () => graphqlClient.request(DocumentsQuery),
});

const upload = useMutation({
  mutationFn: uploadFile,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
});
```

- GraphQL query keys are written by hand. tRPC generates its own through `@trpc/tanstack-react-query`: `src/lib/trpc/trpc.ts` exports `trpc = createTRPCOptionsProxy<TrpcRouter>({ client: trpcClient, queryClient })`, used as `useQuery(trpc.health.check.queryOptions())`, with key `[["health","check"],{"type":"query"}]`.
- A write through tRPC or Koa invalidates the keys of the GraphQL data it changes, and TanStack refetches them.

## Alternatives considered

- **urql** (the original MVP choice). A complete GraphQL client with its own cache, by the same team as gql.tada. Rejected:
  - its cache updates itself only after a GraphQL mutation, and we have none; a tRPC or Koa write is invisible to it, so we would refetch by hand anyway;
  - with TanStack for tRPC, the app would have two caches, two providers and two APIs for the same things (`fetching` versus `isPending`).
- **urql with Graphcache, or Apollo Client** (normalized cache). They store each object once, by type and id, so an object returned by a mutation updates every query that shows it. Rejected for now: the benefit comes from GraphQL mutations, which we do not have. Worth reconsidering if writes move to GraphQL.
- **Relay.** Powerful, and PostGraphile already follows its conventions (connections, global `id`). Rejected: steep learning curve, a compiler, strict conventions; too much for the MVP.
- **A hand-written `request()` with `fetch`** (about 15 lines, using `print` from `@0no-co/graphql.web`, already installed with gql.tada). Same role as graphql-request with no new dependency, but the error handling would be ours to maintain. Rejected in favor of an established library.
- **Plain `fetch` in components.** Fine for one call; no cache, no loading states, no invalidation.

## Consequences

- One cache and one API (`useQuery`, `useMutation`, `isPending`, `error`, `refetch`) for the whole web app, whatever protocol fetched the data. A tRPC write can invalidate a GraphQL query and the other way around.
- The cache is per key, not per entity: the same document in two queries is two separate copies, and each key must be invalidated. Keys need a convention, or small key factory functions, as screens grow.
- Retries, refetch on window focus and deduplication of identical requests come from TanStack defaults; they may need tuning per query.
- The bundle grew from about 775 kB to 868 kB (+26 kB gzip), mostly `graphql`, the reference implementation, which graphql-request uses to print queries.
- graphql-request is stable, but its author now works mostly on its successor, Graffle. If it stops being maintained, the hand-written `request()` above can replace it without touching the components.
- `App.tsx` has a temporary `MembersQuery` check, to be removed with the first real screen (block 6 in the MVP plan).

## Tasks

Block 6 in the MVP plan. The tRPC side of TanStack Query (`@trpc/tanstack-react-query`) was added afterwards, with `src/lib/trpc/` mirroring `src/lib/graphql/`.

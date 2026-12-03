# ADR 0007: A singleton `createTRPCOptionsProxy` for tRPC with TanStack Query

- **Status:** Accepted
- **Date:** 2026-11-16
- **Follows from:** [ADR 0006](0006-graphql-request-and-tanstack-query.md)

## Context

ADR 0006 made TanStack Query the single cache of the web app, with one `queryClient` exported from `src/lib/query-client.ts`.
GraphQL already uses it. tRPC must use it too, through the official integration `@trpc/tanstack-react-query` (tRPC v11).

That package offers two setups:

- **`createTRPCContext`**: returns `TRPCProvider` and `useTRPC`. The app wraps its tree in `<TRPCProvider trpcClient={...} queryClient={...}>`, and each component gets the `trpc` object with `const trpc = useTRPC()`.
- **`createTRPCOptionsProxy`**: creates the `trpc` object directly, in a module, from a client and a `queryClient`. Components import it.

Both produce the same object: for each procedure it builds options for TanStack Query (`queryOptions()`, `mutationOptions()`) and cache keys (`queryKey()`, `pathKey()`).
The difference is where the `queryClient` comes from: React context in the first, a module in the second.

The web app is a single page application built by Vite. It has no server-side rendering, and it already has one module-level `queryClient`.

## Decision

### 1. A singleton options proxy in `src/lib/trpc/trpc.ts`

```ts
export const trpc = createTRPCOptionsProxy<TrpcRouter>({
  client: trpcClient,
  queryClient,
});
```

- `TrpcRouter` is the type-only export of `@doky/server/trpc`: it tells TypeScript which procedures exist, with their inputs and outputs.
- `client` is `trpcClient` from `src/lib/trpc/trpc-client.ts`, which runs the calls (`loggerLink`, `httpBatchLink` on `/api/trpc`).
- `queryClient` is the shared cache from `src/lib/query-client.ts`, the same instance given to `<QueryClientProvider>` in `main.tsx`, because both import the same module.
- At runtime `trpc` is a JavaScript `Proxy`: it records the path you access (`trpc.health.check`) and builds the result on the final call. Nothing is generated per procedure; the router type is what makes wrong paths a type error.

### 2. Usage

```ts
useQuery(trpc.health.check.queryOptions());
// queryKey: [["health","check"],{"type":"query"}]

useMutation(trpc.sources.create.mutationOptions({
  onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.sources.pathKey() }),
}));
```

- Keys and query functions are generated and typed: `data` has the procedure's output type.
- `queryKey()` targets one query (with its input), `pathKey()` a whole router.

### 3. Names and structure

- `src/lib/trpc/` mirrors `src/lib/graphql/`: the name without suffix describes calls (`trpc`, `graphql`), the `Client` suffix runs them (`trpcClient`, `graphqlClient`).
- The object is named `trpc`, as in the tRPC documentation. The method already says what it returns (`trpc.x.queryOptions()`), and the same object also gives mutation options and keys, so names such as `trpcQueryOptions` would be both redundant and imprecise.

## Alternatives considered

- **`createTRPCContext` with `TRPCProvider` and `useTRPC()`.** Needed with server-side rendering, where each request must get its own `queryClient` so users never share cached data; React context is how each render finds its own. Rejected here: a SPA in the browser has one user and one `queryClient`, so the context only adds a provider in `main.tsx` and a `useTRPC()` call in every component, and the object could not be used outside components.
- **The classic integration `@trpc/react-query`** (`createTRPCReact`, `trpc.x.useQuery()`). Rejected: tRPC recommends the new integration for new projects. The classic one wraps TanStack's hooks with its own, so the code no longer reads as plain TanStack Query, while the new one returns plain options for TanStack's own `useQuery` and `useMutation`, the same hooks GraphQL uses.
- **Calling `trpcClient` by hand inside `useQuery`** (`queryFn: () => trpcClient.health.check.query()`, keys written by hand). Works, but throws away generated, typed keys, which is the main gain of the integration.

## Consequences

- One provider only, `<QueryClientProvider>`. tRPC needs nothing else in `main.tsx`.
- `trpc` can be used outside React: in plain functions, event handlers, or before rendering, for example `queryClient.prefetchQuery(trpc.x.queryOptions())`.
- The proxy is bound to the module `queryClient`. Tests that need an isolated cache must clear it (`queryClient.clear()`) or mock the module, instead of rendering with a fresh provider.
- If the app ever adds server-side rendering, switch to `createTRPCContext`: replace `import { trpc }` with `const trpc = useTRPC()` in components, and create the `queryClient` per request. The options API stays the same, so the change is mechanical.
- All `@trpc/*` packages must have the same exact version: `@trpc/tanstack-react-query` 11.28.3 requires `@trpc/client` and `@trpc/server` 11.28.3, so they were all aligned, in the server too.

## Tasks

Follows [ADR 0006](0006-graphql-request-and-tanstack-query.md). `App.tsx` uses `useQuery(trpc.health.check.queryOptions())` as a temporary check, to be removed with the first real screen (block 6 in the MVP plan).

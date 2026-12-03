# ADR 0005: gql.tada for GraphQL types in the web app

- **Status:** Accepted
- **Date:** 2026-11-16
- **Follows from:** [ADR 0004](0004-graphql-schema-export.md)

## Context

The schema is available as `apps/server/src/graphql/schema.graphql` (ADR 0004).
The web app needs TypeScript types for each query: the shape of the result and of the variables.
Two tool families do this:

- **code generation**: a process scans the source files, finds the queries and writes types for each of them;
- **type-level inference**: the TypeScript compiler itself parses the query string and computes its type from the schema.

The goal is the same experience as tRPC: write the query and get its types at once, with no extra step to remember.

## Decision

### 1. gql.tada, with its TypeScript plugin

- `apps/web` depends on `gql.tada`. It brings `@0no-co/graphqlsp`, a plugin for the TypeScript language service (`tsserver`), not an editor extension.
- `apps/web/tsconfig.json`:
  ```json
  "plugins": [{
    "name": "gql.tada/ts-plugin",
    "schema": "../server/src/graphql/schema.graphql",
    "tadaOutputLocation": "./src/lib/graphql/graphql-env.d.ts"
  }]
  ```
- `graphql-env.d.ts` is the schema turned into one TypeScript type (the introspection). It is generated, never edited, and committed, so `tsc` works without a generation step. It keeps the conventional name from the gql.tada documentation.
  - In it every scalar is `unknown`: an introspection carries only scalar names. The TypeScript types of scalars are decided later, see point 2.
  - It also augments the `gql.tada` module (`declare module "gql.tada" { interface setupSchema ... }`), so `graphql` imported straight from `"gql.tada"` is typed too, but without our scalars.

### 2. One configured `graphql()` in `src/lib/graphql/graphql.ts`

```ts
export const graphql = initGraphQLTada<{
  introspection: introspection;
  scalars: { Cursor: string; Datetime: string; JSON: unknown; UUID: string };
}>();

export type { FragmentOf, ResultOf, VariablesOf } from "gql.tada";
export { readFragment } from "gql.tada";
```

- `graphql()` describes queries. At type level it computes result and variables from the schema. At runtime it only parses the string into a `DocumentNode`, which is in the bundle. It does not send requests: that is the client's job (ADR 0006).
- Built-in scalars (`String`, `Int`, `Float`, `Boolean`, `ID`) are mapped by gql.tada. Custom scalars of PostGraphile are mapped here, as they arrive in the JSON. `JSON` is `unknown`, not `any`, so values must be narrowed before use.
- The re-exports follow the gql.tada setup, to have one import point. `readFragment` and `FragmentOf` are used with fragment masking: a component reads only the fields of its own fragment.
- Web code always imports `graphql` from `@/lib/graphql/graphql`, never from `"gql.tada"`, or custom scalars become `unknown`.

### 3. Scripts

- `pnpm gql:generate` (`gql-tada generate output`): regenerates `graphql-env.d.ts`. The editor plugin does it on its own.
- `pnpm gql:check` (`gql-tada check`): validates every query against the schema.
- `build` is `tsc --noEmit && gql-tada check && vite build`.

## Alternatives considered

- **GraphQL Code Generator (client preset).** Very mature, works with every client, and invalid queries fail at generation time. Rejected because it needs a watcher while developing: when it is not running, a changed query no longer matches its generated overload and its type becomes `unknown`. Generated files also grow with every query.
- **Relay compiler.** Code generation tied to Relay as client. Rejected together with Relay (see ADR 0006).
- **No types** (hand-written result types or `any`). Rejected: nothing would warn when the schema and the queries drift apart.

## Consequences

- `tsc` alone does not validate queries: an unknown field compiles. Invalid queries are caught by the editor plugin while typing and by `gql:check`, which runs in `build`. At runtime the server rejects them, but only when that code runs.
- The editor must use the workspace TypeScript version, or the plugin is not loaded (VS Code: "Use Workspace Version").
- A migration that adds a column of a new type (for example `bigint` → `BigInt`, `numeric` → `BigFloat`, `date` → `Date`) adds a custom scalar that is `unknown` until it is mapped in `graphql.ts`.
- Fragments must be passed explicitly (`graphql(query, [Fragment])`), because TypeScript cannot scan the project. Fragment masking is on by default.
- Type-level inference has a cost in the type checker. With a small schema it does not matter; `gql-tada turbo` can cache the results if it ever does.
- After a schema change: restart the server (ADR 0004), then the editor or `pnpm gql:generate` updates `graphql-env.d.ts`; commit both files.

## Tasks

Block 6 in the MVP plan. The GraphQL Code Generator item was removed from the deferred technical work list.

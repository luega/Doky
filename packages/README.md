# packages

Data and generated code shared between `apps/server` (Python) and `apps/web` (TypeScript).
Because the apps use different languages, sharing happens through **language-neutral data**, not shared source code.

- `shared/` – API contracts: OpenAPI schema exported from the server, from which TypeScript types are generated
- `body-ontology/` – the body region hierarchy as JSON/YAML, read by ingestion (Python) and the body map (TypeScript)

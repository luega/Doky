# tests

Cross-app tests. Unit tests live next to each app (`apps/server/tests/`, `apps/web/src/**/*.test.ts`).

- `integration/` – server modules working together (ingestion → storage → agents → RAG) with a real SQLite DB and a fake LLM (pytest)
- `e2e/` – browser tests of user journeys (Playwright), including pairing a second device
- `fixtures/` – **synthetic, anonymized** sample documents only; never real patient data

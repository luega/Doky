# tests

Cross-app tests. Unit tests live next to the code they test inside each app.

- `integration/` – server modules working together (ingestion → storage → RAG) with a real SQLite DB and a mocked LLM
- `e2e/` – browser tests of user journeys
- `fixtures/` – **synthetic, anonymized** sample documents only; never real patient data

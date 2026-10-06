# Contributing

## Workflow

1. Pick an item from `docs/ROADMAP.md`.
2. If it involves a technology choice, write an ADR in `docs/decisions/`.
3. Create a branch, implement with tests, open a pull request.

## Rules

- Never commit real health data, models, or anything from `data/`.
- Keep the server bound to localhost; no new outbound network calls without discussion.
- Update the `README.md` of the folder you change when its purpose evolves.
- Commit messages: `area: short description` (e.g. `rag: add hybrid search`).

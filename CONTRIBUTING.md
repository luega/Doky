# Contributing

## Workflow

1. Pick an item from `docs/ROADMAP.md`.
2. If it involves a technology choice, write an ADR in `docs/decisions/`.
3. Create a branch, implement with tests, open a pull request.

## Tooling

| Part | Tools | Commands |
|---|---|---|
| `apps/server` | Python 3.12, uv, ruff, pytest | `uv sync`, `uv run doky`, `uv run pytest`, `uv run ruff check` |
| `apps/web` | Node 20+, pnpm, Vite, TypeScript | `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm lint` |

`scripts/dev.sh` starts both in development.

## Rules

- Never commit real health data, models, or anything from `data/`.
- Keep the server reachable only from localhost unless LAN mode is explicitly enabled; no new outbound network calls without discussion.
- API types are defined in Pydantic on the server; regenerate the web types instead of editing them by hand.
- Update the `README.md` of the folder you change when its purpose evolves.
- Commit messages: `area: short description` (e.g. `rag: add hybrid search`).

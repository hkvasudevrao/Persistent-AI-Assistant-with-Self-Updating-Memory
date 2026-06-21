# Contributing

Thanks for improving AI Memory Assistant.

## Local Development

1. Run `npm install`.
2. Copy `.env.example`, `client/.env.example`, and `server/.env.example`.
3. Start MongoDB with `docker compose up -d`.
4. Pull a small Ollama model.
5. Run `npm run dev`.

## Code Style

- Keep modules small and focused.
- Prefer rule-based checks before model calls.
- Preserve memory history when updating durable user facts.
- Avoid adding heavyweight dependencies unless they clearly improve the local experience.

## Pull Requests

- Describe the user-facing change.
- Mention any memory behavior changes.
- Include manual test steps.
- Keep unrelated refactors out of feature PRs.

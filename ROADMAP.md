# Development Roadmap

## Phase 1: Local Reliability

- Add integration tests for memory extraction, memory upsert, and chat persistence.
- Add request validation for all API routes with shared schemas.
- Add an Ollama readiness check in the UI.
- Add better fallback behavior when the model returns malformed extraction JSON.

## Phase 2: Memory Quality

- Add explicit user confirmation for low-confidence memories.
- Add semantic embeddings as an optional retrieval mode for stronger relevance.
- Add memory merge suggestions for related keys.
- Add configurable trigger patterns through an admin settings page.

## Phase 3: Conversation Experience

- Add conversation sessions.
- Add streaming responses from Ollama.
- Add search over conversations and memories.
- Add import/export for local memory backups.

## Phase 4: Privacy and Deployment

- Add local authentication.
- Add audit logs for memory changes.
- Add encrypted MongoDB fields for sensitive memories.
- Add Dockerfiles for client and server production deployments.

# AI Memory Assistant

A full-stack local chatbot with persistent, self-updating memory. It uses React, Node.js, Express, MongoDB, and Ollama with a small instruction model such as `qwen2.5:3b-instruct`.

The app is optimized for low-end hardware by avoiding unnecessary LLM calls. Memory extraction only runs after a rule-based trigger phrase matches the user message.

## Features

- Sidebar for stored memories with view, edit, and delete actions.
- Express REST API for chat, memories, conversations, and health checks.
- MongoDB schemas for active memories, memory history, and conversations.
- Ollama integration for local inference.
- Rule-triggered memory extraction using regex patterns.
- Structured JSON extraction for memory categories:
  - `preference`
  - `occupation`
  - `project`
  - `goal`
  - `interest`
  - `skill`
  - `education`
- Upsert behavior that updates memories by stable key and preserves old values in history.

## Architecture

```text
User Message
  -> memoryTrigger
  -> if triggered: memoryExtractor -> upsert MongoDB memory
  -> memoryRetriever
  -> promptBuilder
  -> Ollama response
  -> Conversation saved
```

Project layout:

```text
.
├── client/                  # React + Vite frontend
├── server/                  # Express API
│   └── src/
│       ├── config/          # env and MongoDB connection
│       ├── controllers/     # route handlers
│       ├── middleware/      # memoryTrigger, extractor, retriever, prompt builder
│       ├── models/          # Mongoose schemas
│       ├── routes/          # REST routes
│       └── services/        # Ollama and memory services
├── docker-compose.yml       # MongoDB for local development
├── .env.example
└── ROADMAP.md
```

## Requirements

- Node.js 20+
- npm 10+
- MongoDB 7+ or Docker
- Ollama
- A small local model, recommended:

```powershell
ollama pull qwen2.5:3b-instruct
```

If that exact tag is unavailable on your Ollama install, use another small instruct model and set `OLLAMA_MODEL` accordingly.

## Setup

1. Install dependencies:

```powershell
npm install
```

2. Create environment files:

```powershell
Copy-Item .env.example .env
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

3. Start MongoDB:

```powershell
docker compose up -d
```

4. Start Ollama in another terminal if it is not already running:

```powershell
ollama serve
```

5. Run the app:

```powershell
npm run dev
```

Frontend: `http://localhost:5173`

![alt text](images/ui/Page.png)

## API

### `POST /api/chat`

Request:

```json
{
  "message": "My favorite language is Rust"
}
```

Response includes the assistant message, conversation record, extraction status, stored memory, and memories used.

### `GET /api/memories`

Returns active memories sorted by most recently updated.

### `PATCH /api/memories/:id`

Updates memory fields. Updating `value` preserves the previous value in `history`.

### `DELETE /api/memories/:id`

Soft-deletes a memory by setting `active` to `false`.

### `GET /api/conversations`

Returns recent conversation history.

## Memory Triggers

Extraction is skipped unless the message matches one of these regex-backed phrases:

- `I like...`
- `My favorite...`
- `Remember that...`
- `I work as...`
- `I am a...`
- `I enjoy...`
- `I prefer...`
- `I'm building...`
- `My project...`
- `I study...`

This keeps inference cheap on machines with 8 GB RAM and 2 GB VRAM.

## Database Design

Memory:

- `category`
- `key`
- `value`
- `confidence`
- `sourceMessage`
- `history`
- `createdAt`
- `updatedAt`
- `active`

![alt text](images/backend/memory.png)

Conversation:

- `userMessage`
- `assistantResponse`
- `memoriesUsed`
- `memoryExtractionTriggered`
- `timestamp`

![alt text](images/backend/Conversation.png)

## Low-End Hardware Notes

- Use a 3B or smaller instruct model.
- Keep `num_ctx` at `2048` unless you need longer prompts.
- Memory extraction uses `num_predict: 160`.
- Chat responses use `num_predict: 384`.
- Ollama `keep_alive` defaults to `5m` to avoid constant model reloads while not pinning memory forever.
- Retrieval uses simple keyword matching before falling back to recent memories.

## Scripts

```powershell
npm run dev       # client and server
npm run build     # frontend production build
npm run start     # backend only
npm run lint      # client and server lint
```

## Production Notes

- Put the built frontend behind a static file server or reverse proxy.
- Set `NODE_ENV=production`.
- Lock down `CLIENT_ORIGIN`.
- Use a managed MongoDB instance or a backed-up local MongoDB volume.
- Add authentication before exposing memory endpoints beyond a trusted local network.

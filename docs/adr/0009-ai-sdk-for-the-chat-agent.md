# ADR 0009: The AI SDK for the chat agent, not LangChain or LangGraph

- **Status:** Accepted
- **Date:** 2026-11-16
- **Updated:** 2026-12-01 (retrieval on every question instead of the `searchDocuments` tool, see section 3); 2026-12-03 (sources as a typed `data-source` part, see section 4)
- **Follows from:** the MVP plan, block 5

## Context

Block 5 of the MVP moves the chat agent from the browser to the server. The agent:

- uses one local chat model through Ollama;
- has one tool, `searchDocuments({ query })`, which embeds the query and runs a vector search on `app_hidden.document_chunks`, always filtered by the current member;
- answers only from the documents, citing title and date;
- streams its answer to the web app, which already uses `useChat` from `@ai-sdk/react`.

The web app already depends on the Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/openai-compatible`): `App.tsx` runs a `ToolLoopAgent` in the browser through `DirectChatTransport`, with Ollama as an OpenAI-compatible provider.

The question was whether to build the server agent with LangChain or LangGraph instead.

- **LangChain** is a library of building blocks: model integrations, document loaders, text splitters, vector stores, retrievers, chains. Since v1 its agent (`createAgent`) is built on LangGraph.
- **LangGraph** is a runtime for stateful workflows: the flow is a graph of nodes, state is saved after each step (checkpoints), and a run can pause for a human (interrupt) and resume later.

The MVP budget is about 24 hours, about 4 to 6 of them for block 5.

## Decision

### 1. The AI SDK on the server

_Updated by section 3: in the MVP there is no tool; the server runs the search before calling the model._


- Koa route `POST ${API_PREFIX}/chat` with a `ToolLoopAgent` (or `streamText` with tools), the chat model from `OLLAMA_CHAT_MODEL`, a system prompt, and the tool `searchDocuments`.
- The answer is sent as the AI SDK UI message stream, which `useChat` reads with `DefaultChatTransport`. No adapter in between.
- Embeddings with the same SDK (`embedMany` / `embed`, model from `OLLAMA_EMBED_MODEL`).
- Retrieval is our own function in `apps/server/src/rag/search.ts`: one SQL query with pgvector, `WHERE member_id = ...` before the `ORDER BY embedding <=> ...`. It is not a library retriever, because the member filter is a security rule and must stay visible in our code.

### 2. LangGraph reconsidered for structured extraction

The step after the MVP is structured extraction with human review: the model proposes `Observation`s from a lab report, the user confirms or corrects them, then they are saved with `derivedFrom`. That flow has several steps and waits for a person, possibly for days. This is LangGraph's use case, so it is evaluated there, against the alternative of keeping the state in our own table (e.g. an `extraction_jobs` row with a `pending_review` status) and using the AI SDK for each model call.

### 3. Update 2026-12-01: retrieval on every question, no tool

**Context.** The development machine runs Ollama on CPU (Intel i7-1355U, 30 GB RAM; the Iris Xe GPU is not used by Ollama). Measured with `llama3.2` (3B) on a RAG prompt of about 2000 tokens (question plus 5 chunks): the prompt is read at about 27 tokens/s (about 70 s before the first word), the answer is written at about 7 tokens/s. Models that call tools reliably (7–8B) would be about 2.5 times slower, about 3 minutes per answer. Small models (3–4B) often skip the tool call or call it badly, and then answer from memory.

**Decision.** For the MVP the chat has no tool:

- for each question the server embeds a search query, finds the k = 4 nearest chunks of the current member (`rag/`), and puts them, numbered, in the system prompt;
- the search query is the last user message plus the previous one or two, so a follow-up ("and the year before?") keeps its topic;
- one `streamText` call per answer, with no tools;
- the chunks used are sent to the web app in the UI message stream (document, title, upload date, page, `Binary` URL), always all of them, and the web app shows them in a sources section under the answer; as `data-source` parts, see section 4;
- **no citations in the answer text** (user decision): the prompt asks for one to three full sentences from the excerpts, without source numbers;
- the chat model is `llama3.2:latest` for the MVP; it stays an env var (`OLLAMA_CHAT_MODEL`). A first comparison with `qwen3:4b` was stopped after one question: that tag is the 2025 "thinking" version of Qwen3 4B, which wrote its reasoning as the answer even with `think: false` and ran out of tokens before concluding, and it read the prompt about 1.7 times slower (109 s against 65 s for `llama3.2`). In the same test `llama3.2` answered only `[1]` to "cite them with their number"; with a stricter rule it wrote correct sentences but invented its own citation format (`[Excerpt 2: …]`) and left a fact without a source. So citations are not asked of the model. The instruct version of Qwen3 4B, and newer small models, are compared after the MVP.

**Alternatives.**

- **The `searchDocuments` tool with a small model.** The model decides when to search and can write its own query. Rejected for the MVP: an extra model call (about 15–25 s, since Ollama reuses the prompt already read for the second call) and, above all, small models are unreliable at calling tools; a missed call means an answer without documents.
- **The tool with a 7–8B model.** Reliable tool calls, about 3 minutes per answer on this machine. Rejected for the MVP.
- **Rewriting the question with the model before the search** (query rewriting). Better follow-ups, one more model call. Rejected for the MVP; joining the last user messages is a cheap approximation.

**Consequences.**

- One model call per answer; the time is driven by the prompt size, hence k = 4.
- The model cannot decide not to search: every question gets the chunks, also small talk. Accepted.
- Follow-up questions without their topic can find the wrong chunks; joining the previous user messages reduces it.
- The sources come from the server, not from the model's text or from tool results: the web app shows exactly the chunks that were in the prompt, even when the model ignores formatting rules. The user cannot see which sentence comes from which excerpt; with a model that follows formats reliably, inline citations can be added later.
- After the MVP, with a larger model or faster hardware, `searchDocuments` can become a tool again: the search function in `rag/` stays the same, only the chat service changes.

### 4. Update 2026-12-03: sources as a typed `data-source` part

**Context.** The web app needs, for each chunk in the prompt: the document id, title, upload date, page and a link to the file at that page. The AI SDK has two source parts: `source-url` (`sourceId`, `url`, optional `title`) and `source-document` (`sourceId`, `mediaType`, `title`, optional `filename`). Neither has a date or a page; both have only an untyped `providerMetadata`.

**Decision.**

- One custom data part per chunk, `data-source`, with a typed payload `ChatSource`: `documentId`, `title`, `uploadedAt` (ISO instant), `pageNumber`, `url` (`${API_PREFIX}/fhir/Binary/<id>#page=N`).
- `ChatMessage = UIMessage<never, { source: ChatSource }>` in `apps/server/src/chat/chat.types.ts`, used by the server stream and by `useChat<ChatMessage>` in the web app. The web app imports it as a type from `@doky/server/chat`, like `TrpcRouter` from `@doky/server/trpc`.
- No excerpt text in the part (user decision): title, upload date, page and link are enough to open the source; the date is formatted by the browser in the user's language.

**Alternatives.**

- **`source-url` with page and date in `providerMetadata`.** Rejected: `providerMetadata` is meant for provider data and is not typed, so the web app would read untyped fields.
- **Page and date inside the `title` or the `url` string.** Rejected: the web app would parse strings to show them, and could not format the date.
- **Message metadata (`UIMessage<METADATA>`) with the list of sources.** Possible, one object per answer. Not chosen: data parts are the SDK's way to stream extra typed content next to the text, and they leave metadata free for other uses (e.g. timings).

**Consequences.**

- The web app reads the sources with full types from the same definition the server writes.
- `convertToModelMessages` drops data parts, so old sources are never sent back to the model, even though the browser sends them with the history.
- The sources are not a standard source part: SDK UI components that show source parts would not show them; we render them ourselves.

## Alternatives considered

- **LangChain (`createAgent`, retriever, PGVector store).** Rejected for the MVP:
  - its stream is not the protocol `useChat` reads, so we would need an adapter (`@ai-sdk/langchain`) or a hand-written conversion, to get back what the AI SDK gives directly;
  - most of its building blocks are things we already have or are simple: Postgres with pgvector, a ten-line SQL search, our own chunker;
  - its vector store integration owns the table layout and the query, while ours has a composite foreign key to FHIR resources and a mandatory member filter;
  - a second set of abstractions (messages, tools, runnables) next to the AI SDK already used by the web app.
- **LangGraph.** Rejected for the MVP: one model, one tool and a "call the tool, then answer" loop need no graph, no checkpoints and no interrupts. It adds a framework to learn inside a small time budget, plus the same streaming adapter problem.
- **Plain HTTP calls to Ollama, no SDK.** Rejected: we would rewrite tool calling, the tool loop and the UI stream protocol that the AI SDK already provides and the web app already understands.

## Consequences

- One AI library in the whole project: the same `ai` package on the server and in the web app, the same message types, and `useChat` works without adapters.
- Ollama stays behind the OpenAI-compatible provider: changing model is an env var; changing provider (e.g. another local server) is one line.
- Retrieval and its member filter are plain code and SQL we own and can test, not configuration of a library.
- No built-in persistence of agent runs: chat history and any multi-step state are our responsibility. For the MVP the history lives in the browser (`useChat`), which is enough.
- If a workflow needs pause and resume (extraction with review), LangGraph is evaluated then; the AI SDK parts (model, embeddings) can be reused or replaced at that point.

## Tasks

- Block 5 of the MVP plan: the chat route with the AI SDK, as described above.
- Block 5 (update 2026-12-01): retrieval on every question as in section 3, with `llama3.2`.
- Blocks 5 and 7 (update 2026-12-03): `data-source` parts on the server, typed `useChat<ChatMessage>` in the web app, as in section 4.
- After the MVP: compare `llama3.2` with the instruct version of Qwen3 4B and newer small models on the test documents.
- After the MVP: evaluate LangGraph against our own job table for structured extraction with human review.

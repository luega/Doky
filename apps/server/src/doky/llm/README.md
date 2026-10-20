# llm

Clients for the **local** model runtime. No remote APIs by default.

## Runtime abstraction

Graphs in `agents/` depend on LangChain's `BaseChatModel` and `Embeddings` interfaces, so the runtime can be swapped
without touching graph code. This module builds those objects from settings.

| Provider | How it runs |
|---|---|
| `ollama` | Local Ollama server via `langchain-ollama` (default) |
| `llamacpp` | llama.cpp HTTP server (OpenAI-compatible endpoint) with GGUF files from `models/` |

Plus `list_models()` and `health()` for the Settings screen and `/api/health`.

## Use cases

1. **Explain document** – used by the `explain` graph.
2. **RAG answers** – used by the `chat_rag` graph.
3. **Classification** – structured output used by the `ingest_classify` graph.

## Safety

- Every output is labelled as AI-generated and non-diagnostic.
- Document text is wrapped and passed as data, never as instructions.
- Context length is checked; long documents are summarised in sections (map-reduce).

## Planned files

- `runtime.py` – build chat and embedding models from settings
- `health.py` – reachability and model listing
- `prompts/` – prompt templates

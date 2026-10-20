# llm

Integration with a **local** large language model. No remote APIs by default.

## Provider abstraction

A single interface implemented by each runtime:

- `generate(prompt, options)` – streamed text generation
- `embed(texts)` – embeddings for RAG
- `listModels()` / `health()`

| Provider | How it runs |
|---|---|
| `ollama` | Talks to a local Ollama server (default) |
| `llamacpp` | Talks to a llama.cpp HTTP server |
| `node-llama-cpp` | Runs GGUF models in-process from `models/` |

## Use cases

1. **Explain document** – plain-language summary, what each value means, terms glossary, questions to ask your doctor.
2. **RAG answers** – used by `rag/` to answer questions from retrieved chunks.
3. **Classification fallback** – used by `ingestion/classifiers`.

## Safety

- Every output is labelled as AI-generated and non-diagnostic.
- Document text is wrapped and passed as data, never as instructions.
- Context length is checked; long documents are summarised in sections (map-reduce).

## Planned files

- `provider` – interface definition
- `providers/` – one implementation per runtime
- `explain` – document explanation service (with caching)
- `prompts/` – prompt templates

# 0009 – Agent orchestration: LangGraph

Status: accepted

## Context

Explain, chat and ingestion classification are multi-step LLM workflows (retrieve, grade, answer, cite, retry).
They run on small local models (7–14B), which are unreliable at free-form tool calling.

## Decision

- Use LangGraph (Python) to orchestrate these workflows.
- Build **explicit, mostly deterministic graphs**; avoid open-ended ReAct agents.
- Use Pydantic structured output for classification and extraction steps.
- Persist conversation state with LangGraph's SQLite checkpointer in `data/`.
- Talk to models through LangChain chat/embedding interfaces (`langchain-ollama` by default).

Initial graphs:

| Graph | Steps |
|---|---|
| `ingest_classify` | detect type → classify document → extract body regions → extract lab values |
| `explain` | split → summarize sections (map) → combine (reduce) → glossary |
| `chat_rag` | rewrite question → retrieve → grade relevance → answer with citations → "not found" fallback |

## Consequences

- Each graph node is unit-testable with a fake model.
- Swapping the model runtime does not change graph code.

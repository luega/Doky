# agents

LLM workflows built as LangGraph graphs (see ADR 0009).
Graphs are explicit and mostly deterministic, because small local models are unreliable at free-form tool calling.

## Graphs

### `ingest_classify`
```
text ─► classify_type ─► extract_body_regions ─► extract_lab_values ─► result
```
Structured output (Pydantic) at every step. Low-confidence results are flagged for manual review.

### `explain`
```
document ─► split ─► summarize_section (map) ─► combine (reduce) ─► glossary ─► explanation
```
Results are cached per document and model.

### `chat_rag`
```
question ─► rewrite (uses history) ─► retrieve ─► grade ─┬─► answer_with_citations
                                                         └─► not_found
```
Conversation state is checkpointed with LangGraph's SQLite checkpointer in `data/`.

## Planned files

- `state.py` – typed state for each graph
- `ingest_classify.py`, `explain.py`, `chat_rag.py` – graph definitions
- `nodes/` – reusable node functions

## Testing

Nodes are tested with fake chat models; graphs are tested end-to-end with a fake model and a fixture database.

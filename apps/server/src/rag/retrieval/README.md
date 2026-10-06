# rag/retrieval

Finds the best context for a question.

## Strategy

1. **Query rewriting** – turn follow-ups into standalone questions.
2. **Hybrid search** – vector similarity + full-text (BM25) search.
3. **Metadata filters** – date, type, body region, selected documents.
4. **Fusion** – merge results (reciprocal rank fusion).
5. **Rerank** – optional local reranker model.
6. **Context building** – select top chunks within the model's context budget, keeping citations.

## Planned files

- `retriever` – main entry point
- `hybrid-search` – vector + keyword fusion
- `reranker` – optional reranking
- `context-builder` – assembles the prompt context and citation map

# rag

Retrieval-Augmented Generation: lets the user "talk with their files".

## How it works

```
question ─► retrieval (vector + keyword) ─► rerank ─► top chunks ─► llm (rag-answer prompt) ─► answer + citations
```

## Features

- Answers are grounded **only** in the user's documents; if nothing relevant is found, the assistant says so.
- Every answer lists its sources (document, page) and links to them in the archive.
- Scope filters: ask about all documents, one document, a tag, a date range, or a body region (e.g. "only my knee documents").
- Conversation memory: follow-up questions are rewritten into standalone queries.

## Subfolders

- `indexing/` – chunking and embedding at import time
- `retrieval/` – searching and ranking at question time

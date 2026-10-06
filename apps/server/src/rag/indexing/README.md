# rag/indexing

Prepares documents for semantic search. Runs as the last stage of the ingestion pipeline.

## Steps

1. **Chunk** – split text by structure (sections, tables, pages) with a size limit and overlap. Lab tables are kept as row-level chunks.
2. **Enrich** – attach metadata to each chunk: document id, page, date, document type, body regions.
3. **Embed** – compute vectors with the local embedding model (batched).
4. **Store** – write chunks to the DB and vectors to the vector store.

## Re-indexing

When the embedding model changes, all chunks are re-embedded in the background. The index records which model produced each vector.

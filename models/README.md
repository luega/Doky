# models

**Local model files. Not committed.**

Used only with the in-process `node-llama-cpp` provider; with Ollama, models are managed by Ollama itself.

Expected content:

- Chat/instruct model in GGUF format (a small medical-aware or general model, 3–8B parameters for laptops)
- Embedding model
- Optional reranker model

`scripts/` will include a helper to download recommended models.

# models

**Local model files. Not committed.**

Used only with the `llamacpp` provider (GGUF files loaded by a llama.cpp server).
With Ollama (the default), models are managed by Ollama itself.

Expected content:

- Chat/instruct model in GGUF format (3–8B parameters for laptops, 7–14B for desktops with a GPU)
- Embedding model
- Optional reranker model

`scripts/` will include a helper to download recommended models.

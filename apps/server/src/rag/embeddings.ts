import { embedMany } from "ai";
import { env } from "../env.js";
import { ollama } from "../lib/ollama.js";

const EMBEDDING_DIMENSIONS = 1024;

const model = ollama.embeddingModel(env.ollamaEmbedModel);

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const { embeddings } = await embedMany({ model, values: texts });
  for (const embedding of embeddings) {
    if (embedding.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(
        `The embedding model ${env.ollamaEmbedModel} returns ${embedding.length} dimensions, the database expects ${EMBEDDING_DIMENSIONS}.`,
      );
    }
  }
  return embeddings;
}

import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { env } from "../env.js";

export const ollama = createOpenAICompatible({ name: "ollama", baseURL: `${env.ollamaUrl}/v1` });

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name} (see .env.example)`);
  }
  return value;
}

export const env = {
  databaseUrl: requireEnv("DATABASE_URL"),
  apiHost: requireEnv("API_HOST"),
  apiPort: Number(requireEnv("API_PORT")),
  apiPrefix: requireEnv("API_PREFIX"),
  ollamaUrl: requireEnv("OLLAMA_URL"),
  ollamaEmbedModel: requireEnv("OLLAMA_EMBED_MODEL"),
  ollamaChatModel: requireEnv("OLLAMA_CHAT_MODEL"),
  isDevelopment: process.env.NODE_ENV === "development",
};

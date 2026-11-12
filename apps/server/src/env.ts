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
  isDevelopment: process.env.NODE_ENV === "development",
};

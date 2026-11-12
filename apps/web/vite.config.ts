import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const rootDir = path.resolve(import.meta.dirname, "../..");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, "");
  for (const name of ["API_HOST", "API_PORT", "API_PREFIX"]) {
    if (!env[name]) {
      throw new Error(`Missing environment variable ${name} (see .env.example)`);
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    define: {
      "import.meta.env.API_PREFIX": JSON.stringify(env.API_PREFIX),
    },
    resolve: {
      alias: { "@": path.resolve(import.meta.dirname, "./src") },
    },
    server: {
      proxy: { [env.API_PREFIX]: `http://${env.API_HOST}:${env.API_PORT}` },
    },
  };
});

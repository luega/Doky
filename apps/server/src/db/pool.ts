import pg from "pg";
import { env } from "../env.js";

export const pool = new pg.Pool({ connectionString: env.databaseUrl });

pool.on("error", (error) => {
  console.error("Idle Postgres connection error:", error);
});

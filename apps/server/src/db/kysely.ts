import pg from "pg";
import { env } from "../env.js";
import { CamelCasePlugin, Kysely, PostgresDialect } from "kysely";
import type { DB } from "./types.js";

const pool = new pg.Pool({ connectionString: env.databaseUrl });
pool.on("error", (error) => {
  console.error("Idle Postgres connection error:", error);
});

export const db = new Kysely<DB>({
  dialect: new PostgresDialect({ pool }),
  plugins: [new CamelCasePlugin({ maintainNestedObjectKeys: true })],
});

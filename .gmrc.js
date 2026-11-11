const { existsSync } = require("node:fs");
const path = require("node:path");

const envFile = path.join(__dirname, ".env");
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const regenerateTypes = {
  _: "command",
  shadow: false,
  command: 'pnpm --filter @doky/server db:types --url "$GM_DBURL"',
};

module.exports = {
  migrationsFolder: "./db/migrations",
  afterCurrent: [regenerateTypes],
  afterAllMigrations: [regenerateTypes],
};

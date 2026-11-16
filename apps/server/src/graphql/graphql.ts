import { postgraphile } from "postgraphile";
import { PostGraphileAmberPreset } from "postgraphile/presets/amber";
import { makePgService } from "postgraphile/adaptors/pg";
import { env } from "../env.js";
import path from "node:path";
import { grafserv } from "postgraphile/grafserv/koa/v3";
import type Koa from "koa";

const pgl = postgraphile({
  extends: [PostGraphileAmberPreset],
  pgServices: [
    makePgService({
      connectionString: env.databaseUrl,
      schemas: ["app_public"],
    }),
  ],
  schema: {
    defaultBehavior: "-insert -update -delete",
    exportSchemaSDLPath: env.isDevelopment
      ? path.resolve(import.meta.dirname, "schema.graphql")
      : undefined,
    sortExport: true,
  },
  grafserv: {
    graphqlPath: `${env.apiPrefix}/graphql`,
    graphiqlPath: `${env.apiPrefix}/graphiql`,
    graphiqlStaticPath: `${env.apiPrefix}/ruru-static/`,
  },
});

export async function addPglToApp(app: Koa): Promise<void> {
  const serv = pgl.createServ(grafserv);
  await serv.addTo(app, null);
}

import type Koa from "koa";
import { postgraphile } from "postgraphile";
import { makePgService } from "postgraphile/adaptors/pg";
import { grafserv } from "postgraphile/grafserv/koa/v3";
import { PostGraphileAmberPreset } from "postgraphile/presets/amber";
import { env } from "./env.js";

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

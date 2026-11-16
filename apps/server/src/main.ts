import Koa from "koa";
import { addPglToApp } from "./graphql/graphql.js";
import { koaTrpcAdapter } from "./trpc/adapter.js";
import { koaApiRouter } from "./routes/index.js";
import { env } from "./env.js";
import { bootstrap } from "./bootstrap.js";
import { db } from "./db/index.js";

await bootstrap(db);

const app = new Koa();

await addPglToApp(app);
app.use(koaTrpcAdapter);
app.use(koaApiRouter.routes());
app.use(koaApiRouter.allowedMethods());

app.listen(env.apiPort, env.apiHost, () => {
  console.log(`API listening on http://${env.apiHost}:${env.apiPort}`);
});

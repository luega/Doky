import Koa from "koa";
import Router from "@koa/router";
import { addPglToApp } from "./graphql.js";
import { env } from "./env.js";
import { healthRouter } from "./routes/health.js";
import { koaTrpcAdapter } from "./trpc.js";

const app = new Koa();
await addPglToApp(app);

const router = new Router({ prefix: env.apiPrefix });
router.use(healthRouter.routes());
router.use(koaTrpcAdapter.routes());
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(env.apiPort, env.apiHost, () => {
  console.log(`API listening on http://${env.apiHost}:${env.apiPort}`);
});

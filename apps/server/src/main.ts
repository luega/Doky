import Router from "@koa/router";
import Koa from "koa";

import { greetingRouter } from "./routes/greeting.js";
import { healthRouter } from "./routes/health.js";

const HOST = "127.0.0.1";
const PORT = 4321;

const router = new Router({ prefix: "/api" });
router.use(healthRouter.routes());
router.use(greetingRouter.routes());

const app = new Koa();
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(PORT, HOST, () => {
  console.log(`API listening on http://${HOST}:${PORT}`);
});

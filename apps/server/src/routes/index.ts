import Router from "@koa/router";
import { env } from "../env.js";
import { healthRouter } from "./health.js";

export const koaApiRouter = new Router({ prefix: env.apiPrefix });
koaApiRouter.use(healthRouter.routes());

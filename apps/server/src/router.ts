import { bodyParser } from "@koa/bodyparser";
import Router from "@koa/router";
import { env } from "./env.js";
import { healthKoaRouter } from "./health/health.router.koa.js";
import { fhirKoaRouter } from "./fhir/fhir.router.koa.js";
import { chatKoaRouter } from "./chat/chat.router.koa.js";

export const koaApiRouter = new Router({ prefix: env.apiPrefix });
koaApiRouter.use(bodyParser({ enableTypes: ["json"] }));
koaApiRouter.use(healthKoaRouter.routes());
koaApiRouter.use(fhirKoaRouter.routes());
koaApiRouter.use(chatKoaRouter.routes());

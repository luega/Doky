import Router from "@koa/router";
import { env } from "./env.js";
import { fhirKoaRouter } from "./fhir/fhir.router.koa.js";
import { healthKoaRouter } from "./health/health.router.koa.js";

export const koaApiRouter = new Router({ prefix: env.apiPrefix });
koaApiRouter.use(healthKoaRouter.routes());
koaApiRouter.use(fhirKoaRouter.routes());

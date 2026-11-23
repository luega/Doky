import Router from "@koa/router";
import { binaryKoaRouter } from "./binary/binary.router.koa.js";

export const fhirKoaRouter = new Router({ prefix: "/fhir" });
fhirKoaRouter.use(binaryKoaRouter.routes());

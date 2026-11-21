import { documentsTrpcRouter } from "../documents/documents.router.trpc.js";
import { healthTrpcRouter } from "../health/health.router.trpc.js";
import { trpc } from "./init.js";

export const trpcRouter = trpc.router({
  documents: documentsTrpcRouter,
  health: healthTrpcRouter,
});
export type TrpcRouter = typeof trpcRouter;

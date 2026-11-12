import { trpc } from "./init.js";
import { healthRouter } from "./routers/health.js";

export const trpcRouter = trpc.router({
  health: healthRouter,
});
export type TrpcRouter = typeof trpcRouter;

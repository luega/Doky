import { createTRPCClient, httpBatchLink, loggerLink } from "@trpc/client";
import type { TrpcRouter } from "@doky/server/trpc";

export const trpcClient = createTRPCClient<TrpcRouter>({
  links: [
    loggerLink({
      enabled: (opts) =>
        import.meta.env.DEV ||
        (opts.direction === "down" && opts.result instanceof Error),
    }),
    httpBatchLink({ url: `${import.meta.env.API_PREFIX}/trpc` }),
  ],
});

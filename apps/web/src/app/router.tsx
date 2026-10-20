import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";

import { HomePage } from "../features/home/HomePage";
import { Layout } from "./Layout";
import { PlaceholderPage } from "./PlaceholderPage";

const rootRoute = createRootRoute({ component: Layout });

const placeholder = (path: string, title: string) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: () => <PlaceholderPage title={title} />,
  });

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: HomePage }),
  placeholder("/archive", "Archive"),
  placeholder("/chat", "Chat"),
  placeholder("/body-map", "Body map"),
  placeholder("/settings", "Settings"),
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

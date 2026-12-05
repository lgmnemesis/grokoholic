import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent, NotFoundPage } from "@/lib/error-component";
import { Shell } from "@/components/shelf/shell";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: () => (
      <Shell>
        <NotFoundPage />
      </Shell>
    ),
  });
}

import { createFileRoute } from "@tanstack/react-router";
import { notFoundJson } from "@/lib/catalog/serve.server";

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: async () => notFoundJson(),
      POST: async () => notFoundJson(),
      PUT: async () => notFoundJson(),
      PATCH: async () => notFoundJson(),
      DELETE: async () => notFoundJson(),
    },
  },
});

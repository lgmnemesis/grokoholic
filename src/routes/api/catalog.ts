import { createFileRoute } from "@tanstack/react-router";
import { catalogOptions, jsonBody, resolveCatalog } from "@/lib/catalog/serve.server";

export const Route = createFileRoute("/api/catalog")({
  server: {
    handlers: {
      GET: async () => {
        const { catalog } = await resolveCatalog();
        return jsonBody(catalog);
      },
      OPTIONS: async () => catalogOptions(),
    },
  },
});

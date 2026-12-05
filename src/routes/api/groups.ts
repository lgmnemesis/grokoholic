import { createFileRoute } from "@tanstack/react-router";
import { jsonBody, resolveCatalog } from "@/lib/catalog/serve.server";

export const Route = createFileRoute("/api/groups")({
  server: {
    handlers: {
      GET: async () => {
        const { catalog } = await resolveCatalog();
        return jsonBody(catalog.groups);
      },
    },
  },
});

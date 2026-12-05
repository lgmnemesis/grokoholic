import { createFileRoute } from "@tanstack/react-router";
import { jsonBody, resolveCatalog } from "@/lib/catalog/serve.server";
import { recipeJoinRecipes } from "@/lib/catalog/schema";

export const Route = createFileRoute("/api/rooms.json")({
  server: {
    handlers: {
      GET: async () => {
        const { catalog } = await resolveCatalog();
        return jsonBody(recipeJoinRecipes(catalog));
      },
    },
  },
});

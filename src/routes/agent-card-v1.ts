import { createFileRoute } from "@tanstack/react-router";
import schema from "@/lib/agent-card-v1.schema.json";
import { jsonBody, catalogOptions } from "@/lib/catalog/serve.server";

export const Route = createFileRoute("/agent-card-v1")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const accept = request.headers.get("accept") ?? "";
        const contentType = accept.includes("application/json") && !accept.includes("application/schema+json")
          ? "application/json; charset=utf-8"
          : "application/schema+json; charset=utf-8";
        return jsonBody(schema, 200, contentType);
      },
      OPTIONS: async () => catalogOptions(),
    },
  },
});

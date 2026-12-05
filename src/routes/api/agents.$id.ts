import { createFileRoute } from "@tanstack/react-router";
import { catalogOptions } from "@/lib/catalog/serve.server";
import { agentCardBody } from "@/lib/catalog/agents-serve";

export const Route = createFileRoute("/api/agents/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => agentCardBody(params.id.replace(/\.json$/i, "")),
      OPTIONS: async () => catalogOptions(),
    },
  },
});

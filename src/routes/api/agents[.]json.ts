import { createFileRoute } from "@tanstack/react-router";
import { catalogOptions } from "@/lib/catalog/serve.server";
import { agentsListBody } from "@/lib/catalog/agents-serve";

export const Route = createFileRoute("/api/agents.json")({
  server: {
    handlers: {
      GET: async ({ request }) => agentsListBody(request),
      OPTIONS: async () => catalogOptions(),
    },
  },
});
